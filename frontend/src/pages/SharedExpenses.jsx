import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import { DollarSign, ArrowUpRight, ArrowDownRight, Plus, HelpCircle, FileText, CheckCircle2, UserCheck } from 'lucide-react';

const SharedExpenses = () => {
  const { user } = useContext(AuthContext);
  const [summary, setSummary] = useState(null);
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [selectedGroupDetails, setSelectedGroupDetails] = useState(null);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  // New bill form
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');

  const fetchExpensesData = async () => {
    try {
      const [sumRes, groupsRes] = await Promise.all([
        api.get('/expenses/summary'),
        api.get('/roommates/groups')
      ]);
      setSummary(sumRes.data);
      setGroups(groupsRes.data);
      if (groupsRes.data.length > 0 && !selectedGroupId) {
        setSelectedGroupId(groupsRes.data[0].id.toString());
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load shared expense splits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpensesData();
  }, []);

  const loadGroupBills = async (groupId) => {
    if (!groupId) return;
    try {
      const [billsRes, detailsRes] = await Promise.all([
        api.get(`/expenses/group/${groupId}`),
        api.get(`/roommates/groups/${groupId}`)
      ]);
      setBills(billsRes.data);
      setSelectedGroupDetails(detailsRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load roommate bills');
    }
  };

  useEffect(() => {
    if (selectedGroupId) {
      loadGroupBills(selectedGroupId);
    }
  }, [selectedGroupId]);

  const handleCreateBill = async (e) => {
    e.preventDefault();
    if (!selectedGroupId || !billTitle || !billAmount) {
      toast.error('Please fill in all bill details');
      return;
    }
    const amount = parseFloat(billAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      // Create expense
      await api.post('/expenses', {
        groupId: parseInt(selectedGroupId),
        title: billTitle,
        totalAmount: amount
      });
      toast.success('Bill successfully logged and split equally!');
      setBillTitle('');
      setBillAmount('');
      fetchExpensesData();
      loadGroupBills(selectedGroupId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to split expense');
    }
  };

  const handleSettleSplit = async (splitId) => {
    try {
      await api.put(`/expenses/splits/${splitId}/pay`);
      toast.success('Split settled successfully!');
      fetchExpensesData();
      if (selectedGroupId) {
        loadGroupBills(selectedGroupId);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to settle debt split');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Shared Expense Splits</h1>
        <p className="text-slate-500 mt-1">Split rent, utility bills, or groceries with your co-living flatmates.</p>
      </div>

      {/* Net Balance Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Net Co-living Balance</span>
            <h3 className={`text-3xl font-extrabold mt-2 ${summary?.netBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {summary?.netBalance >= 0 ? '+' : ''}₹{summary?.netBalance || 0}
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-4 font-semibold">
            {summary?.netBalance >= 0 ? 'You are owed overall' : 'You owe overall'}
          </p>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">You Owe Others</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-red-600">₹{summary?.totalOwed || 0}</span>
              <ArrowUpRight className="h-5 w-5 text-red-500" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4 capitalize font-medium">unsettled splits</p>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">You Are Owed</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-emerald-600">₹{summary?.totalOwedToUser || 0}</span>
              <ArrowDownRight className="h-5 w-5 text-emerald-500" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4 capitalize font-medium">pending payments</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Group ledger and active debts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Bills Splits Feed */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-800">Roommate Ledger</h2>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">Select Group:</span>
                <select
                  className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white font-medium"
                  value={selectedGroupId}
                  onChange={e => setSelectedGroupId(e.target.value)}
                >
                  <option value="">-- Select Group --</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {bills.length === 0 ? (
              <p className="text-slate-500 text-sm">No split expenses logged in this group yet.</p>
            ) : (
              <div className="space-y-4">
                {bills.map(b => (
                  <div key={b.id} className="p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">{b.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">Paid by {b.paidById === user?.id ? 'You' : b.paidBy?.name} on {new Date(b.createdAt).toLocaleDateString()}</p>
                      </div>
                      <span className="text-md font-extrabold text-slate-800">₹{parseFloat(b.totalAmount)}</span>
                    </div>

                    {/* splits visualization */}
                    <div className="mt-4 pt-3 border-t border-slate-100/50 grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {b.splits?.map(split => (
                        <div key={split.id} className="p-2 rounded bg-white border border-slate-100 text-[10px] flex justify-between items-center">
                          <div>
                            <span className="font-bold text-slate-700 block">{split.user?.name}</span>
                            <span className="text-slate-400">₹{parseFloat(split.shareAmount)}</span>
                          </div>
                          <span className={`h-2 w-2 rounded-full ${split.isPaid ? 'bg-emerald-500' : 'bg-rose-500'}`} title={split.isPaid ? 'Paid' : 'Unpaid'}></span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Settle Debts ledger */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6">Pending Payments Checklist</h2>
            {summary?.owesList?.length === 0 ? (
              <p className="text-slate-500 text-sm">You have zero outstanding roommate debts. You're fully settled up!</p>
            ) : (
              <div className="space-y-3">
                {summary?.owesList?.map(o => (
                  <div key={o.splitId} className="p-4 bg-red-50/30 rounded-xl border border-red-100/50 flex justify-between items-center">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{o.title}</h4>
                      <p className="text-xs text-slate-500">Owe to: <strong className="text-slate-700">{o.owedTo}</strong></p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-md font-extrabold text-red-600">₹{o.amount}</span>
                      <button
                        onClick={() => handleSettleSplit(o.splitId)}
                        className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors shadow-sm"
                      >
                        Settle Paid
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Split Bill Panel */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-1.5">
              <Plus className="h-5 w-5 text-indigo-500" /> Log Split Bill
            </h2>

            {groups.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                You must form or join a roommate group before logging shared expenses. Create one in Roommate matching first.
              </p>
            ) : (
              <form onSubmit={handleCreateBill} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Roommate Group</label>
                  <select
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={selectedGroupId}
                    onChange={e => setSelectedGroupId(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Group --</option>
                    {groups.map(g => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Expense Title</label>
                  <input
                    type="text"
                    placeholder="e.g. WiFi Bill, Electricity, Milk"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={billTitle}
                    onChange={e => setBillTitle(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Total Bill Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="Enter bill total cost"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={billAmount}
                    onChange={e => setBillAmount(e.target.value)}
                    required
                  />
                </div>

                <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100 text-slate-700 flex gap-2">
                  <UserCheck className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                  <span className="text-[10px] leading-relaxed">
                    The bill will be divided equally among all group members. We'll automatically allocate individual debit split ledgers.
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Log Split
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedExpenses;
