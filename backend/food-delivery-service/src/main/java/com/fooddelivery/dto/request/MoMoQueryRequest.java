package com.fooddelivery.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MoMoQueryRequest {
    private String partnerCode;
    private String accessKey;
    private String requestId;
    private String orderId;
    private String signature;
    private String lang;
}

