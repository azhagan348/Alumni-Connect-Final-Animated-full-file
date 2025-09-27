// src/pages/Payments.jsx
import React, { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { db } from "../firebase";
import { doc, updateDoc, increment } from "firebase/firestore";

export default function Payments() {
  const [searchParams] = useSearchParams();
  const campaignId = searchParams.get("campaignId");

  useEffect(() => {
    const loadGPay = async () => {
      if (!window.google) return;

      const paymentsClient = new window.google.payments.api.PaymentsClient({
        environment: "TEST", // change to "PRODUCTION" later
      });

      const paymentRequest = {
        apiVersion: 2,
        apiVersionMinor: 0,
        allowedPaymentMethods: [
          {
            type: "CARD",
            parameters: {
              allowedAuthMethods: ["PAN_ONLY", "CRYPTOGRAM_3DS"],
              allowedCardNetworks: ["VISA", "MASTERCARD"],
            },
            tokenizationSpecification: {
              type: "PAYMENT_GATEWAY",
              parameters: {
                gateway: "razorpay", // or "stripe"
                gatewayMerchantId: "your-merchant-id",
              },
            },
          },
        ],
        merchantInfo: {
          merchantId: "01234567890123456789", // replace with real merchantId
          merchantName: "Alumni Fundraising",
        },
        transactionInfo: {
          totalPriceStatus: "FINAL",
          totalPriceLabel: "Donation",
          totalPrice: "15.00", // 💡 You can make this dynamic
          currencyCode: "INR",
          countryCode: "IN",
        },
      };

      paymentsClient.isReadyToPay(paymentRequest).then((response) => {
        if (response.result) {
          const button = paymentsClient.createButton({
            onClick: () =>
              paymentsClient.loadPaymentData(paymentRequest).then(async (paymentData) => {
                console.log("✅ Payment success:", paymentData);
                alert("🎉 Donation successful!");

                // 🔹 Update Firestore fundraising campaign
                if (campaignId) {
                  const campaignRef = doc(db, "fundraising", campaignId);
                  await updateDoc(campaignRef, {
                    raised: increment(100), // 💡 match the amount donated
                  });
                }
              }),
          });

          document.getElementById("gpay-btn").appendChild(button);
        }
      });
    };

    loadGPay();
  }, [campaignId]);

  return (
    <div className="min-h-screen bg-white-500 text-white p-6 text-center">
      <h1 className="text-2xl font-bold mb-6">Donate via Google Pay</h1>
      <p className="mb-4 text-gray-300">
        Support the campaign (ID: {campaignId}) securely with Google Pay.
      </p>
      <div id="gpay-btn" className="flex justify-center"></div>

      <button
        className="mt-6 underline text-gray-400"
        onClick={() => window.history.back()}
      >
        ← Back
      </button>
    </div>
  );
}