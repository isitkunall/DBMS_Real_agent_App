import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { CreditCard, ShieldCheck } from 'lucide-react';

const PaymentPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [paymentData, setPaymentData] = useState({ amount: '', method: 'credit_card' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/payments', {
        booking_id: parseInt(bookingId),
        amount: parseFloat(paymentData.amount),
        method: paymentData.method
      });
      toast.success('Payment successful! Booking Confirmed.');
      navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Payment failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-6">
        <div className="text-center">
          <div className="inline-flex p-3 bg-indigo-50 text-indigo-600 rounded-2xl mb-4">
            <CreditCard className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Complete Payment</h2>
          <p className="text-xs text-slate-400 mt-1">Settle your booking deposit fee safely.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Payment Amount (₹)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="e.g. 8500"
              value={paymentData.amount}
              onChange={e => setPaymentData({ ...paymentData, amount: e.target.value })}
            />
            <small className="text-[10px] text-slate-400 mt-1.5 block">Enter exact property price to validate.</small>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Payment Method</label>
            <select
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={paymentData.method}
              onChange={e => setPaymentData({ ...paymentData, method: e.target.value })}
            >
              <option value="credit_card">Credit Card</option>
              <option value="paypal">PayPal</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>
          </div>

          <div className="p-3 bg-indigo-50/50 rounded-xl text-slate-500 border border-slate-100 flex gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0" />
            <span className="text-[10px] leading-relaxed">
              Secured connection. StaySphere encrypts and protects all transaction data audits.
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm disabled:opacity-50"
          >
            Pay Now
          </button>
        </form>
      </div>
    </div>
  );
};

export default PaymentPage;
