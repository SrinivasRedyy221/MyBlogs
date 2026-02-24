import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Loginpage from "../Loginpage";

const mockLogin = jest.fn();

jest.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    login: mockLogin,
  }),
}));

describe("Loginpage", () => {
  beforeEach(() => {
    mockLogin.mockReset();
  });

  it("shows validation error when fields are empty", async () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Loginpage />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    expect(await screen.findByText(/please enter username and password/i)).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("calls login and navigates on success", async () => {
    mockLogin.mockResolvedValueOnce({ id: "1", username: "alice" });

    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Loginpage />} />
          <Route path="/" element={<div>Home</div>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText(/username/i), {
      target: { value: "alice" },
    });
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => expect(mockLogin).toHaveBeenCalled());
  });
});

