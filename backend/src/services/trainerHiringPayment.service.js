import HiringPayment from "../models/hiringPayment.model.js";
import TrainerHiring from "../models/trainerHiring.model.js";
import crypto from "crypto";

// Generate payment for online trainer hiring
export const generateTrainerHiringPaymentService = async (userId, hiringId, amount) => {
    try {
        // Verify hiring exists
        const hiring = await TrainerHiring.findOne({
            where: {
                id: hiringId,
                userId,  // Ensure user owns this hiring request
                hiringType: 'online'  // Only online hiring needs payment
            }
        });
        console.log("this is hiring", hiring);

        if (!hiring) {
            throw new Error("Hiring request not found or not eligible for payment");
        }

        if (!hiring.trainerId) {
    throw new Error("Trainer ID missing in hiring record");
}

        // Calculate amounts (keep as decimals)
        const amountNum = parseFloat(amount);
        const taxAmount = parseFloat((amountNum * 0.13).toFixed(2));
        const totalAmount = parseFloat((amountNum + taxAmount).toFixed(2));

        console.log("Amount:", amountNum);
        console.log("Tax Amount:", taxAmount);
        console.log("Total Amount:", totalAmount);

        // Generate transaction UUID
        const transactionUuid = Date.now().toString();

        // Create signature for eSewa
        const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=EPAYTEST`;
        const secret = "8gBm/:&EnhH.1/q";

        const signature = crypto
            .createHmac("sha256", secret)
            .update(message)
            .digest("base64");

        // Create payment record
       const paymentRecord = await HiringPayment.create({
    amount: totalAmount,
    paymentStatus: "pending", 
    transactionId: transactionUuid, 
    paymentGateway: "esewa",
    currency: "NPR",
    userId,
    trainerId: hiring.trainerId, 
    hiringId
});

console.log("Created payment record:", paymentRecord);

        // Return eSewa form data
        const paymentData = {
            amount,
            tax_amount: taxAmount,
            total_amount: totalAmount,
            transaction_uuid: transactionUuid,
            product_code: "EPAYTEST",
            signature,
            signed_field_names: "total_amount,transaction_uuid,product_code",
            success_url: "http://localhost:5173/payment/trainer-hiring/success",
            failure_url: "http://localhost:5173/payment/trainer-hiring/failure",
            product_service_charge: 0,
            product_delivery_charge: 0,
        };

        return paymentData;

    } catch (err) {
        console.error("Error generating payment:", err);
        throw err;
    }
};

// Verify trainer hiring payment
export const verifyTrainerHiringPaymentService = async (uuid) => {
    try {
        // Get payment record
        const payment = await HiringPayment.findOne({
            where: { transaction_uuid: uuid }
        });

        if (!payment) {
            throw new Error("Payment not found");
        }

        // Verify with eSewa API
        const response = await fetch(
            `https://rc.esewa.com.np/api/epay/transaction/status/?product_code=EPAYTEST&total_amount=${payment.amount}&transaction_uuid=${uuid}`
        );

        const data = await response.json();

        if (data.status === "COMPLETE") {
            // Update payment status
            payment.status = "VERIFIED";
            payment.paymentDetails = JSON.stringify(data);
            await payment.save();

            // Update hiring status
            const hiring = await TrainerHiring.findByPk(payment.hiringId);
            if (hiring) {
                hiring.status = "active";
                await hiring.save();
            }

            return {
                success: true,
                message: "Payment verified successfully",
                payment,
                hiring
            };
        } else {
            throw new Error("Payment verification failed with eSewa");
        }

    } catch (err) {
        console.error("Error verifying payment:", err);
        throw err;
    }
};
