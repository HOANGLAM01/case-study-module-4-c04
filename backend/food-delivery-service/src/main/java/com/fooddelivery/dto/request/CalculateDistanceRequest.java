package com.fooddelivery.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CalculateDistanceRequest {
    
    @NotNull(message = "Latitude from is required")
    private Double latFrom;
    
    @NotNull(message = "Longitude from is required")
    private Double lngFrom;
    
    @NotNull(message = "Latitude to is required")
    private Double latTo;
    
    @NotNull(message = "Longitude to is required")
    private Double lngTo;
}

