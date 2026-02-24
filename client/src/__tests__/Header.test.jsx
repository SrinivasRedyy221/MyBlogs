import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Header from "../Header";

const mockLogout = jest.fn();

jest.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "1", username: "alice" },
    logout: mockLogout,
    bootstrapping: false,
  }),
}));

describe("Header", () => {
  beforeEach(() => {
    mockLogout.mockReset();
  });

  it("calls logout when clicking logout button", () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /logout/i }));
    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});

