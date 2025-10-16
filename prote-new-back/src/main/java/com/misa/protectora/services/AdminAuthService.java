package com.misa.protectora.services;

import com.misa.protectora.models.LoginAdminRequest;
import com.misa.protectora.models.TokenResponse;

public interface AdminAuthService {

	TokenResponse login(LoginAdminRequest request);

}
