
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  createOrder,
  verifyPayment as verifyPaymentApi
} from "../../services/PaymentService";
import "../../css/payment.css";

const RAZORPAY_SCRIPT =
  "https://checkout.razorpay.com/v1/checkout.js";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT;
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const paymentData = location.state;

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleVerifyPayment = async (paymentResponse) => {
    setLoading(true);
    setErrorMessage("");
    setStatusMessage("Verifying payment. Please wait...");

    try {
      await verifyPaymentApi({
        orderId: paymentResponse.razorpay_order_id,
        paymentId: paymentResponse.razorpay_payment_id,
        signature: paymentResponse.razorpay_signature
      });

      setStatusMessage("Payment successfully verified.");

      alert("Payment verified successfully!");
      navigate("/industry");
    } catch (error) {
      console.error("Payment verification failed:", error);

      setErrorMessage(
        "Payment verification failed. Please contact support before trying again."
      );
      setStatusMessage("");
    } finally {
      setLoading(false);
    }
  };

  const makePayment = async () => {
    if (!paymentData) {
      setErrorMessage("Payment details are missing. Please select a request again.");
      return;
    }

    const amount = Number(paymentData.amount);

    if (
      !paymentData.donorId ||
      !paymentData.industryId ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setErrorMessage("Invalid payment details. Please check the selected request.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setStatusMessage("Loading secure payment checkout...");

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay checkout. Check your internet connection.");
      }

      setStatusMessage("Creating payment order...");

      const orderResponse = await createOrder({
        donorId: paymentData.donorId,
        industryId: paymentData.industryId,
        amount: amount
      });

      if (
        !orderResponse ||
        !orderResponse.orderId ||
        !orderResponse.key ||
        !Number.isFinite(Number(orderResponse.amount))
      ) {
        throw new Error("Invalid order details received from the payment server.");
      }

      const options = {
        key: orderResponse.key,
        amount: Number(orderResponse.amount),
        currency: "INR",
        name: "Beyond Waste",
        description: "Organic Waste Processing Contribution",
        order_id: orderResponse.orderId,

        prefill: {
          name: paymentData.donorName || "",
          email: paymentData.email || "",
          contact: paymentData.phone || ""
        },

        notes: {
          donorId: String(paymentData.donorId),
          industryId: String(paymentData.industryId)
        },

        handler: async (response) => {
          await handleVerifyPayment(response);
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
            setStatusMessage("");
          }
        },

        theme: {
          color: "#064e3b"
        }
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setLoading(false);
        setStatusMessage("");

        setErrorMessage(
          response.error?.description ||
          "Payment failed. Please try again."
        );
      });

      razorpay.open();
      setStatusMessage("");
    } catch (error) {
      console.error("Payment initialization failed:", error);

      setErrorMessage(
        error.response?.data?.message ||
        error.message ||
        "Unable to start payment. Please try again."
      );

      setStatusMessage("");
      setLoading(false);
    }
  };

  if (!paymentData) {
    return (
      <div className="payment-page">
        <div className="payment-card">
          <h2>Payment Details Not Found</h2>
          <p>Please select a request before proceeding to payment.</p>
          <button onClick={() => navigate("/industry")}>
            Back to Industry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="payment-header">
        <h2>🌱 Beyond Waste</h2>
        <span>Secure Payment</span>
      </div>

      <div className="payment-wrapper">
        <div className="payment-card">
          <h1>Pay Donor</h1>

          <p className="subtitle">
            Support sustainable food recovery
          </p>

          <div className="donor-box">
            <p>Donor</p>
            <h3>{paymentData.donorName || "Beyond Waste Partner"}</h3>
          </div>

          <div className="amount-box">
            <span>Payment Amount</span>
            <h2>₹{Number(paymentData.amount).toFixed(2)}</h2>
          </div>

          {statusMessage && (
            <p role="status">{statusMessage}</p>
          )}

          {errorMessage && (
            <p role="alert" className="error-message">
              {errorMessage}
            </p>
          )}

          <button
            className="pay-button"
            onClick={makePayment}
            disabled={loading}
          >
            {loading ? "Please wait..." : "Proceed to Pay →"}
          </button>
        </div>

        <div className="impact-card">
          <div className="image-overlay">
            <h3>IMPACT METRIC</h3>
            <h1>Reduce Food Waste</h1>
            <p>
              Every contribution helps convert waste into renewable resources.
            </p>
          </div>
        </div>
      </div>

      <footer>
        © 2026 Beyond Waste · Privacy · Terms
      </footer>
    </div>
  );
};

export default Payment;
                



