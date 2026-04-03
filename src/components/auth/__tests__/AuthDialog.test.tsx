import { test, expect, vi, afterEach, describe } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthDialog } from "../AuthDialog";

vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ children, open }: any) => (open ? <div>{children}</div> : null),
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h2>{children}</h2>,
  DialogDescription: ({ children }: any) => <p>{children}</p>,
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children, onClick }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
}));

vi.mock("../SignInForm", () => ({
  SignInForm: ({ onSuccess }: any) => (
    <div data-testid="sign-in-form">
      <button data-testid="signin-success" onClick={onSuccess}>
        Trigger Success
      </button>
    </div>
  ),
}));

vi.mock("../SignUpForm", () => ({
  SignUpForm: ({ onSuccess }: any) => (
    <div data-testid="sign-up-form">
      <button data-testid="signup-success" onClick={onSuccess}>
        Trigger Success
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
});

describe("AuthDialog", () => {
  describe("initial render", () => {
    test("renders signin mode by default", () => {
      render(<AuthDialog open={true} onOpenChange={vi.fn()} />);

      expect(screen.getByText("Welcome back")).toBeDefined();
      expect(screen.getByText("Sign in to your account to continue")).toBeDefined();
      expect(screen.getByTestId("sign-in-form")).toBeDefined();
    });

    test("renders signup mode when defaultMode is signup", () => {
      render(
        <AuthDialog open={true} onOpenChange={vi.fn()} defaultMode="signup" />
      );

      expect(screen.getByText("Create an account")).toBeDefined();
      expect(
        screen.getByText("Sign up to start creating AI-powered React components")
      ).toBeDefined();
      expect(screen.getByTestId("sign-up-form")).toBeDefined();
    });

    test("does not render when open is false", () => {
      render(<AuthDialog open={false} onOpenChange={vi.fn()} />);

      expect(screen.queryByText("Welcome back")).toBeNull();
      expect(screen.queryByTestId("sign-in-form")).toBeNull();
    });
  });

  describe("mode switching", () => {
    test("switches to signup when Sign up link is clicked", async () => {
      const user = userEvent.setup();
      render(<AuthDialog open={true} onOpenChange={vi.fn()} />);

      await user.click(screen.getByRole("button", { name: "Sign up" }));

      expect(screen.getByTestId("sign-up-form")).toBeDefined();
      expect(screen.getByText("Create an account")).toBeDefined();
      expect(screen.queryByTestId("sign-in-form")).toBeNull();
    });

    test("switches to signin when Sign in link is clicked", async () => {
      const user = userEvent.setup();
      render(
        <AuthDialog open={true} onOpenChange={vi.fn()} defaultMode="signup" />
      );

      await user.click(screen.getByRole("button", { name: "Sign in" }));

      expect(screen.getByTestId("sign-in-form")).toBeDefined();
      expect(screen.getByText("Welcome back")).toBeDefined();
      expect(screen.queryByTestId("sign-up-form")).toBeNull();
    });

    test("updates mode when defaultMode prop changes", () => {
      const { rerender } = render(
        <AuthDialog open={true} onOpenChange={vi.fn()} defaultMode="signin" />
      );

      expect(screen.getByTestId("sign-in-form")).toBeDefined();

      rerender(
        <AuthDialog open={true} onOpenChange={vi.fn()} defaultMode="signup" />
      );

      expect(screen.getByTestId("sign-up-form")).toBeDefined();
    });

    test("resets to new defaultMode when defaultMode prop changes", async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <AuthDialog open={true} onOpenChange={vi.fn()} defaultMode="signup" />
      );

      // Switch to signin manually
      await user.click(screen.getByRole("button", { name: "Sign in" }));
      expect(screen.getByTestId("sign-in-form")).toBeDefined();

      // Change defaultMode to signup — effect fires and resets mode
      rerender(
        <AuthDialog open={true} onOpenChange={vi.fn()} defaultMode="signup" />
      );

      expect(screen.getByTestId("sign-up-form")).toBeDefined();
    });
  });

  describe("toggle prompts", () => {
    test("shows signup toggle prompt in signin mode", () => {
      render(<AuthDialog open={true} onOpenChange={vi.fn()} />);

      expect(screen.getByText(/Don't have an account\?/)).toBeDefined();
      expect(screen.getByRole("button", { name: "Sign up" })).toBeDefined();
    });

    test("shows signin toggle prompt in signup mode", () => {
      render(
        <AuthDialog open={true} onOpenChange={vi.fn()} defaultMode="signup" />
      );

      expect(screen.getByText(/Already have an account\?/)).toBeDefined();
      expect(screen.getByRole("button", { name: "Sign in" })).toBeDefined();
    });
  });

  describe("success handling", () => {
    test("calls onOpenChange(false) when SignInForm succeeds", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<AuthDialog open={true} onOpenChange={onOpenChange} />);

      await user.click(screen.getByTestId("signin-success"));

      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    test("calls onOpenChange(false) when SignUpForm succeeds", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(
        <AuthDialog open={true} onOpenChange={onOpenChange} defaultMode="signup" />
      );

      await user.click(screen.getByTestId("signup-success"));

      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });
  });

  describe("open/close behavior", () => {
    test("shows content when open becomes true", () => {
      const { rerender } = render(
        <AuthDialog open={false} onOpenChange={vi.fn()} />
      );

      expect(screen.queryByText("Welcome back")).toBeNull();

      rerender(<AuthDialog open={true} onOpenChange={vi.fn()} />);

      expect(screen.getByText("Welcome back")).toBeDefined();
    });

    test("hides content when open becomes false", () => {
      const { rerender } = render(
        <AuthDialog open={true} onOpenChange={vi.fn()} />
      );

      expect(screen.getByText("Welcome back")).toBeDefined();

      rerender(<AuthDialog open={false} onOpenChange={vi.fn()} />);

      expect(screen.queryByText("Welcome back")).toBeNull();
    });
  });
});
