package com.jdc.expensetracker.security.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequestDto(
        @NotBlank(message = "Email ထည့်ရန်လိုအပ်ပါသည်။")
        @Email(message = "မှန်ကန်သော Email လိပ်စာထည့်ပါ။")
        String email,

        @NotBlank(message = "Reset Code ထည့်ရန်လိုအပ်ပါသည်။")
        @Size(min =6, max = 6, message = "Reset Code မှာ၆ လုံး ဖြစ်ရပါမည်။ ")
        String resetCode,

        @NotBlank(message = "Password အသစ် ထည့်ရန်လိုအပ်ပါသည်။")
        @Size(min = 6, max = 10, message = "Password မှာ အနည်းဆုံး ၆လုံးရှိရပါမည်။")
        String newPassword
) {
}
