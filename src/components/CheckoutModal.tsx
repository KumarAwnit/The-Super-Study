import React, { useState } from 'react';
import { Course, ValidityType } from '../types';
import { 
  X, 
  CreditCard, 
  ShieldCheck, 
  CheckCircle2, 
  Lock, 
  Sparkles, 
  Zap,
  Wallet,
  Globe,
  Award,
  Video,
  FileText,
  HelpCircle,
  BarChart2,
  Mail
} from 'lucide-react';

interface CheckoutModalProps {
  course: Course | null;
  initialValidity: ValidityType;
  onClose: () => void;
  onConfirmPurchase: (courseId: string, validityType: ValidityType, paymentMethod: string) => Promise<void>;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  course,
  initialValidity,
  onClose,
  onConfirmPurchase,
}) => {
  if (!course) return null;

  const [selectedValidity, setSelectedValidity] = useState<ValidityType>(initialValidity);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'RAZORPAY' | 'CARD' | 'NET_BANKING' | 'WALLET'>('UPI');
  const [upiId, setUpiId] = useState('student@upi');
  const [selectedWallet, setSelectedWallet] = useState('Paytm Wallet');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedOpt = course.validityOptions.find((v) => v.type === selectedValidity) || course.validityOptions[0];

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      let pMethodLabel = 'UPI / GPay';
      if (paymentMethod === 'UPI') pMethodLabel = `UPI / GPay (${upiId})`;
      else if (paymentMethod === 'RAZORPAY') pMethodLabel = 'Razorpay Secure Gateway';
      else if (paymentMethod === 'CARD') pMethodLabel = 'Debit/Credit Card';
      else if (paymentMethod === 'NET_BANKING') pMethodLabel = 'Net Banking (SBI / HDFC / ICICI)';
      else if (paymentMethod === 'WALLET') pMethodLabel = `Digital Wallet (${selectedWallet})`;

      await onConfirmPurchase(course.id, selectedValidity, pMethodLabel);
      setIsProcessing(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Payment processing failed. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden my-6 text-slate-900">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">100% Secure Checkout & Instant Access</h3>
              <p className="text-xs text-slate-400">Official Exam Portal Guarantee • ₹99 / ₹199 Pricing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleCheckout} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
          {/* Course Summary Card */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <img
              src={course.thumbnail}
              alt={course.title}
              className="w-20 h-14 rounded-xl object-cover shadow-xs"
            />
            <div className="flex-1">
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase tracking-wide inline-block mb-1">
                {course.category}
              </span>
              <h4 className="text-sm font-extrabold text-slate-900 line-clamp-1">{course.title}</h4>
              <p className="text-xs text-slate-500 mt-0.5">{course.instructor.name}</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400 font-medium line-through">₹2,999</div>
              <div className="text-xl font-extrabold text-indigo-700">₹{selectedOpt.price}</div>
            </div>
          </div>

          {/* Student Benefits Showcase */}
          <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Student Benefits Included with this Course:</span>
              </h5>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-200 text-amber-900 rounded-full">
                ₹{selectedOpt.price} One-Time Payment
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-700">
              <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> One-time payment (No subscriptions)</div>
              <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Instant course activation</div>
              <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Lifetime access & course updates</div>
              <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> HD Video Lectures + PDF Notes</div>
              <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Full Mock Tests & PYQs Bank</div>
              <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> AI-Powered Mock Tests & Doubt Support</div>
              <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Performance Analysis Dashboard</div>
              <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Official Certificate of Completion</div>
            </div>
          </div>

          {/* Validity Option Selection */}
          <div>
            <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block mb-2">
              Course Validity Option
            </label>
            <div className="space-y-2">
              {course.validityOptions.map((opt) => (
                <label
                  key={opt.type}
                  onClick={() => setSelectedValidity(opt.type)}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                    selectedValidity === opt.type
                      ? 'bg-indigo-50/80 border-indigo-600 text-slate-900 shadow-xs ring-2 ring-indigo-600/20'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="validity"
                      checked={selectedValidity === opt.type}
                      onChange={() => setSelectedValidity(opt.type)}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">{opt.label}</div>
                      <div className="text-[11px] text-slate-500">
                        {opt.durationDays ? `Active for ${opt.durationDays} days` : 'Unlimited Lifetime Access'}
                      </div>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-indigo-700">₹{opt.price.toLocaleString('en-IN')}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block mb-2">
              Payment Methods (Supported in India)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              
              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`p-2.5 rounded-xl border text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  paymentMethod === 'UPI'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>UPI / GPay</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('RAZORPAY')}
                className={`p-2.5 rounded-xl border text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  paymentMethod === 'RAZORPAY'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>Razorpay</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('CARD')}
                className={`p-2.5 rounded-xl border text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  paymentMethod === 'CARD'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <span>Cards</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('NET_BANKING')}
                className={`p-2.5 rounded-xl border text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  paymentMethod === 'NET_BANKING'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Globe className="w-4 h-4 text-indigo-400" />
                <span>Net Banking</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('WALLET')}
                className={`p-2.5 rounded-xl border text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  paymentMethod === 'WALLET'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Wallet className="w-4 h-4 text-purple-400" />
                <span>Wallets</span>
              </button>

            </div>
          </div>

          {/* Payment Details Form Inputs */}
          {paymentMethod === 'UPI' && (
            <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Enter VPA / UPI ID
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="9876543210@paytm or alex@okicici"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Instant UPI auto-debit request sent to Google Pay, PhonePe, Paytm, or BHIM app.
              </p>
            </div>
          )}

          {paymentMethod === 'RAZORPAY' && (
            <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl text-xs space-y-1.5 text-blue-900 font-medium">
              <div className="font-extrabold flex items-center gap-1.5 text-blue-950">
                <ShieldCheck className="w-4 h-4 text-blue-600" /> Razorpay Official Checkout Gateway
              </div>
              <p>Supports Google Pay, PhonePe, Cards, NetBanking, Paytm, and EMI options.</p>
            </div>
          )}

          {paymentMethod === 'CARD' && (
            <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Debit / Credit Card Number</label>
                <input
                  type="text"
                  defaultValue="4242 •••• •••• 4242"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-mono"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Expiry Date</label>
                  <input
                    type="text"
                    defaultValue="12/28"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">CVV / CVC Code</label>
                  <input
                    type="text"
                    defaultValue="888"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-mono"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {paymentMethod === 'NET_BANKING' && (
            <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <label className="text-[11px] font-bold text-slate-700 block mb-1">Select Net Banking Bank</label>
              <select className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800">
                <option>State Bank of India (SBI)</option>
                <option>HDFC Bank</option>
                <option>ICICI Bank</option>
                <option>Axis Bank</option>
                <option>Punjab National Bank (PNB)</option>
                <option>Kotak Mahindra Bank</option>
                <option>Bank of Baroda</option>
              </select>
            </div>
          )}

          {paymentMethod === 'WALLET' && (
            <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <label className="text-[11px] font-bold text-slate-700 block mb-1">Select Digital Wallet</label>
              <select 
                value={selectedWallet} 
                onChange={(e) => setSelectedWallet(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800"
              >
                <option>Paytm Wallet</option>
                <option>Amazon Pay Balance</option>
                <option>MobiKwik Wallet</option>
                <option>Airtel Money</option>
                <option>PhonePe Wallet</option>
              </select>
            </div>
          )}

          {/* After Payment Automation Highlights */}
          <div className="p-3.5 bg-emerald-50/80 border border-emerald-200/80 rounded-2xl space-y-1.5 text-[11px] text-emerald-900 font-medium">
            <div className="font-extrabold text-emerald-950 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Post-Payment Instant Activation Workflow:
            </div>
            <ul className="grid grid-cols-2 gap-1 text-[10.5px] font-bold text-emerald-900">
              <li>✓ Course unlocked automatically</li>
              <li>✓ Added to "My Courses"</li>
              <li>✓ PDF Invoice generated</li>
              <li>✓ Recorded in "Purchase History"</li>
              <li>✓ Email confirmation dispatched</li>
              <li>✓ Synced on all your devices</li>
            </ul>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-bold">
              {errorMsg}
            </div>
          )}

          {/* Order Total & Submit Button */}
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 font-bold">
                {selectedOpt.price === 0 ? 'TSS Free Batch Offer:' : 'Total Amount Payable:'}
              </span>
              <div className="text-right">
                <span className={`text-2xl font-black ${selectedOpt.price === 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                  {selectedOpt.price === 0 ? 'FREE (₹0)' : `₹${selectedOpt.price}`}
                </span>
                <span className="text-xs text-slate-400 block font-normal">
                  {selectedOpt.price === 0 ? 'No credit card or payment required' : 'Includes GST & Instant Certificate'}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className={`w-full py-4 rounded-xl text-sm font-black shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
                selectedOpt.price === 0
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/20'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
              }`}
            >
              {isProcessing ? (
                <span>Activating Free Batch Access...</span>
              ) : selectedOpt.price === 0 ? (
                <>
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>Claim 100% Free Access Now (₹0)</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-slate-950" />
                  <span>Pay ₹{selectedOpt.price} & Unlock Course Instantly</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

