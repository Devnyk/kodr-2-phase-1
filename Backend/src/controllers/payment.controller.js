const Razorpay = require("razorpay");
const paymentModel = require("../models/payment.model");
const productModel = require("../models/product.model");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

async function createPayment(req, res) {
  try {
    const productId = req.params.productId;
    const product = await productModel.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const order = await razorpay.orders.create({
      amount: product.price.amount * 100,
      currency: product.price.currency,
    });

    const payment = await paymentModel.create({
      orderId: order.id,
      product: product._id,
      user: req.user._id,
      price: {
        amount: product.price.amount,
        currency: product.price.currency,
      },
      status: "pending",
    });

       const user = req.user;

    return res.status(201).json({
      success: true,
      order,
      payment,
      user,
      message: "Payment initiated successfully",
    });
  } catch (error) {
    console.error("Payment creation error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
}


async function verifyPayment(req, res) {
  const { razorpayOrderId, razorpayPaymentId, signature } = req.body;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const {
    validatePaymentVerification,
  } = require("razorpay/dist/utils/razorpay-utils");
  const result = validatePaymentVerification(
    {
      payment_id: razorpayPaymentId,
      order_id: razorpayOrderId,
    },
    signature,
    secret
  );
  if (result) {
    await paymentModel.findOneAndUpdate({
      orderId: razorpayOrderId,
    },{
      paymentId: razorpayPaymentId,
      signature: signature,
      status: "completed"
    })
    res.status(200).json({ message: "Payment verified successfully" })
  } else {
    res.status(400).json({ message: "Invalid signature, payment verification failed" })     
    await paymentModel.findOneAndUpdate({
    })
  }
  
}

module.exports = {
  createPayment,
  verifyPayment,
};