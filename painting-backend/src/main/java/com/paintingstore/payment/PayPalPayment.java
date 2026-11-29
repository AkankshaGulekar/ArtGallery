package com.paintingstore.payment;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import com.paintingstore.entity.Order;

@Component
public class PayPalPayment implements PaymentMethod {

    private static final String CURRENCY = "USD";
    private static final ParameterizedTypeReference<Map<String, Object>> MAP_TYPE =
            new ParameterizedTypeReference<>() { };

    private final String clientId;
    private final String clientSecret;
    private final BigDecimal inrPerUsd;
    private final RestClient client;

    public PayPalPayment(@Value("${paypal.client-id}") String clientId,
                         @Value("${paypal.client-secret}") String clientSecret,
                         @Value("${paypal.base-url}") String baseUrl,
                         @Value("${paypal.inr-per-usd}") BigDecimal inrPerUsd) {
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.inrPerUsd = inrPerUsd;
        this.client = RestClient.builder().baseUrl(baseUrl).build();
    }

    @Override
    public PaymentType type() {
        return PaymentType.PAYPAL;
    }

    @Override
    public PaymentSession start(Order order) {
        BigDecimal usd = toUsd(order.getTotal());
        Map<String, Object> body = Map.of(
                "intent", "CAPTURE",
                "purchase_units", List.of(Map.of(
                        "reference_id", "order_" + order.getId(),
                        "amount", Map.of(
                                "currency_code", CURRENCY,
                                "value", usd.toPlainString()))));
        try {
            String token = accessToken();
            Map<String, Object> response = client.post()
                    .uri("/v2/checkout/orders")
                    .headers(h -> h.setBearerAuth(token))
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(MAP_TYPE);

            if (response == null || response.get("id") == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY, "Could not start the payment");
            }
            String providerOrderId = String.valueOf(response.get("id"));
            order.setProviderOrderId(providerOrderId);
            return new PaymentSession(
                    type(), order.getId(), providerOrderId, clientId, usd, CURRENCY);
        } catch (RestClientException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Could not start the payment");
        }
    }

    @Override
    public String confirm(Order order, Map<String, String> data) {
        String paypalOrderId = data.get("orderID");
        if (paypalOrderId == null || !paypalOrderId.equals(order.getProviderOrderId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid payment details");
        }

        Map<String, Object> response;
        try {
            String token = accessToken();
            response = client.post()
                    .uri("/v2/checkout/orders/{id}/capture", paypalOrderId)
                    .headers(h -> h.setBearerAuth(token))
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of())
                    .retrieve()
                    .body(MAP_TYPE);
        } catch (RestClientException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Payment verification failed");
        }
        return captureId(response, toUsd(order.getTotal()));
    }

    private String accessToken() {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("grant_type", "client_credentials");
        Map<String, Object> response = client.post()
                .uri("/v1/oauth2/token")
                .headers(h -> h.setBasicAuth(clientId, clientSecret))
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(form)
                .retrieve()
                .body(MAP_TYPE);
        if (response == null || response.get("access_token") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "PayPal is unavailable");
        }
        return String.valueOf(response.get("access_token"));
    }

    @SuppressWarnings("unchecked")
    private String captureId(Map<String, Object> response, BigDecimal expected) {
        try {
            if (response == null || !"COMPLETED".equals(response.get("status"))) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Payment verification failed");
            }
            List<Map<String, Object>> units = (List<Map<String, Object>>) response.get("purchase_units");
            Map<String, Object> payments = (Map<String, Object>) units.get(0).get("payments");
            List<Map<String, Object>> captures = (List<Map<String, Object>>) payments.get("captures");
            Map<String, Object> capture = captures.get(0);
            Map<String, Object> amount = (Map<String, Object>) capture.get("amount");

            boolean ok = "COMPLETED".equals(capture.get("status"))
                    && CURRENCY.equals(amount.get("currency_code"))
                    && expected.compareTo(new BigDecimal(String.valueOf(amount.get("value")))) == 0;
            if (!ok) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Payment verification failed");
            }
            return String.valueOf(capture.get("id"));
        } catch (ClassCastException | NullPointerException | IndexOutOfBoundsException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Payment verification failed");
        }
    }

    private BigDecimal toUsd(BigDecimal rupees) {
        return rupees.divide(inrPerUsd, 2, RoundingMode.HALF_UP);
    }
}