import React from 'react';
import { OrderReceipt } from '../types';
import { X, Printer, Download, CheckCircle, ShieldCheck, FileText, ExternalLink } from 'lucide-react';

interface ReceiptModalProps {
  receipt: OrderReceipt | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ receipt, onClose }) => {
  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden my-8 print:bg-white print:text-slate-900 print:shadow-none print:border-none">
        
        {/* Receipt Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-5 border-b border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">Official Payment Receipt</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition-colors flex items-center gap-1 text-xs px-2.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Receipt Printable Body */}
        <div className="p-6 space-y-6 text-slate-200 print:text-slate-900">
          
          {/* Top Brand Banner */}
          <div className="flex items-start justify-between border-b border-slate-800 print:border-slate-300 pb-4">
            <div>
              <div className="text-xl font-extrabold tracking-tight text-white print:text-slate-900">EDUSPHERE ACADEMY</div>
              <p className="text-xs text-slate-400 print:text-slate-600 mt-0.5">Verified Digital Learning Invoice</p>
            </div>
            <div className="text-right">
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                receipt.status === 'COMPLETED' 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
              }`}>
                <CheckCircle className="w-3 h-3" />
                <span>{receipt.status}</span>
              </span>
              <div className="text-xs font-mono text-slate-400 print:text-slate-600 mt-1">{receipt.orderId}</div>
            </div>
          </div>

          {/* Student & Date Info */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 print:text-slate-500 uppercase font-semibold text-[10px] block">Billed To Student</span>
              <div className="font-bold text-slate-100 print:text-slate-900 mt-0.5">{receipt.studentName}</div>
              <div className="text-slate-400 print:text-slate-600">{receipt.studentEmail}</div>
            </div>
            <div>
              <span className="text-slate-400 print:text-slate-500 uppercase font-semibold text-[10px] block">Purchase Date</span>
              <div className="font-medium text-slate-200 print:text-slate-900 mt-0.5">
                {new Date(receipt.purchaseDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
          </div>

          {/* Course & Item Table */}
          <div className="border border-slate-800 print:border-slate-300 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 print:bg-slate-100 text-slate-400 print:text-slate-700 font-semibold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Course / Item</th>
                  <th className="p-3">Validity Term</th>
                  <th className="p-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-slate-200">
                <tr>
                  <td className="p-3">
                    <div className="font-bold text-slate-200 print:text-slate-900">{receipt.courseTitle}</div>
                    <div className="text-[11px] text-slate-400 print:text-slate-600">Digital Access & PDF Materials</div>
                  </td>
                  <td className="p-3 font-medium text-indigo-400 print:text-indigo-700">
                    {receipt.validityType.replace('_', ' ')}
                  </td>
                  <td className="p-3 text-right font-bold text-slate-100 print:text-slate-900">
                    ₹{receipt.subtotal.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Price Breakdown */}
          <div className="space-y-1.5 text-xs text-slate-300 print:text-slate-800 pt-2 border-t border-slate-800 print:border-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-400 print:text-slate-600">Subtotal</span>
              <span>₹{receipt.subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 print:text-slate-600">Taxes & Fees</span>
              <span>₹{receipt.tax.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-white print:text-slate-900 pt-2 border-t border-slate-800 print:border-slate-300">
              <span>Total Paid</span>
              <span className="text-indigo-400 print:text-indigo-700">₹{receipt.totalPaid.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Payment Method & Security Hash */}
          <div className="p-3.5 bg-slate-950 print:bg-slate-100 rounded-xl border border-slate-800 print:border-slate-300 space-y-1 text-xs">
            <div className="flex justify-between text-slate-300 print:text-slate-800">
              <span className="text-slate-400 print:text-slate-600">Payment Method:</span>
              <span className="font-medium">{receipt.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-slate-300 print:text-slate-800">
              <span className="text-slate-400 print:text-slate-600">Audit Hash:</span>
              <span className="font-mono text-[10px] text-slate-400 print:text-slate-600">{receipt.transactionHash}</span>
            </div>
          </div>

          <div className="text-[11px] text-center text-slate-400 print:text-slate-600">
            Thank you for learning with EduSphere Library. Keep this receipt for your records.
          </div>

        </div>

      </div>
    </div>
  );
};
