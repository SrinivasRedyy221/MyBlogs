import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../auth/ProtectedRoute";

jest.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    isAuthenticated: false,
    bootstrapping: false,
  }),
}));

describe("ProtectedRoute", () => {
  it("redirects to login when unauthenticated", () => {
    render(
      <MemoryRouter initialEntries={["/create"]}>
        <Routes>
          <Route
            path="/create"
            element={
              <ProtectedRoute>
                <div>Secret</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/login page/i)).toBeInTheDocument();
  });
});

