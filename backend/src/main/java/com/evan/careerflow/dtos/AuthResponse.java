package com.evan.careerflow.dtos;

public class AuthResponse {
    private String token;
    private Object profile;

    public AuthResponse(String token) {
        this.token = token;
    }

    public AuthResponse(String token, Object profile) {
        this.token = token;
        this.profile = profile;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public Object getProfile() {
        return profile;
    }

    public void setProfile(Object profile) {
        this.profile = profile;
    }
}
