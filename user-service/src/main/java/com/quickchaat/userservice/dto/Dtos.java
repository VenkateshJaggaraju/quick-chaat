package com.quickchaat.userservice.dto;

import com.quickchaat.userservice.constants.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;

/**
 * Request and response DTOs used by this service.
 */
public final class Dtos {
    private Dtos() {
    }

    public record AdminCreateRequest(@Email @NotBlank String email,
                                     @Size(min = 8, max = 72) @NotBlank String password,
                                     @NotBlank String fullName,
                                     String phone) {
    }

    public record AuthResponse(String accessToken,
                               String refreshToken,
                               UserResponse user) {
    }

    public record ForgotPasswordRequest(@Email @NotBlank String email) {
    }

    public record LoginRequest(@Email @NotBlank String email,
                               @NotBlank String password) {
    }

    public record PhoneRequest(@Pattern(regexp = "^\\+?[0-9]{7,15}$") String phone) {
    }

    public record RefreshRequest(@NotBlank String refreshToken) {
    }

    public record RegisterRequest(@Email @NotBlank String email,
                                  @Size(min = 8, max = 72) String password,
                                  @NotBlank String fullName,
                                  String phone,
                                  @NotNull Role role) {
    }

    public record ResetPasswordRequest(@Email @NotBlank String email,
                                       @NotBlank @Size(min = 6, max = 6) String otp,
                                       @NotBlank @Size(min = 8, max = 72) String newPassword) {
    }

    public record StatusRequest(boolean active) {
    }

    public record UpdateProfileRequest(@NotBlank String fullName) {
    }

    public record InternalUserResponse(Long id, String email) {
    }

    public record UserResponse(Long id,
                               String email,
                               String fullName,
                               String phone,
                               Role role,
                               boolean active) {
    }

    public record VerifyRegistrationRequest(@Email @NotBlank String email,
                                            @NotBlank @Size(min = 6, max = 6) String otp) {}

    public record VerifyResetOtpRequest(@Email @NotBlank String email,
                                        @NotBlank @Size(min = 6, max = 6) String otp) {
    }
}
