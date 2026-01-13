import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Stack,
  Paper,
  useTheme,
} from "@mui/material";
import { useBudgeting } from "../../hooks/useBudgeting";
import { useExpenses } from "../../hooks/useExpenses";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import BudgetTable from "../../components/admin/budgeting/BudgetTable";
import ExpenseTable from "../../components/admin/expense/ExpenseTable";
import TabButtonsWithReport from "../../components/general/TabButtonsWithReport";
import EditBudgetModal from "../../components/admin/budgeting/BudgetEditModal";
import { useDispatch, useSelector } from "react-redux";
import { fetchBudgets } from "../../store/budgetSlice";
import { fetchExpenses } from "../../store/expenseSlice";
import { fetchReimbursements } from "../../store/reimbursementSlice";
import BusinessIcon from "@mui/icons-material/Business";
import { useLocation } from "../../contexts/LocationContext";
import { motion, AnimatePresence } from "framer-motion";
import { styled } from "@mui/material/styles";

// Styled Components
const DashboardContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(4),
  minHeight: "100vh",
  backgroundColor: "#f8fafc",
  width: "100%",
  maxWidth: "1800px",
  margin: "0 auto",
}));

const DashboardCard = styled(Card)(({ theme }) => ({
  borderRadius: 16,
  boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
  border: "1px solid rgba(226, 232, 240, 0.8)",
  backgroundColor: "white",
  height: "100%",
  width: "300px",
  transition: "all 0.3s ease",
  "&:hover": {
    boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
  },
}));

const ChartCard = styled(Card)(({ theme }) => ({
  borderRadius: 16,
  boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
  border: "1px solid rgba(226, 232, 240, 0.8)",
  backgroundColor: "white",
  fontFamily: '"Poppins", sans-serif',
}));

const GradientTypography = styled(Typography)(({ theme }) => ({
  background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  fontWeight: 700,
  fontFamily: '"Poppins", sans-serif',
}));

const StyledSelect = styled(Select)(({ theme }) => ({
  borderRadius: 12,
  fontFamily: '"Poppins", sans-serif',
  backgroundColor: "#f8fafc",
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "#e2e8f0",
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "#3b82f6",
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "#3b82f6",
    borderWidth: 2,
  },
}));

const LegendItem = styled(Box)(({ theme, color }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
  "& .legend-dot": {
    width: 12,
    height: 12,
    borderRadius: 2,
    backgroundColor: color,
  },
  "& .legend-text": {
    fontSize: "0.875rem",
    color: "#64748b",
    fontFamily: '"Poppins", sans-serif',
  },
}));

const AdminDashboard = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("budget");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const { currentLoc } = useLocation();

  const { reimbursements } = useSelector((state) => state?.reimbursement);

  const {
    allBudgets,
    budgets,
    loading: budgetLoading,
    meta: budgetMeta,
    page: budgetPage,
    setPage: setBudgetPage,
    handleOpen: handleBudgetOpen,
    search: budgetSearch,
    setSearch: setBudgetSearch,
    filterMonth: budgetFilterMonth,
    setFilterMonth: setBudgetFilterMonth,
    filterYear: budgetFilterYear,
    setFilterYear: setBudgetFilterYear,
    getMonthByNumber: getBudgetMonthByNumber,
    setLimit: setBudgetLimit,
    limit: budgetLimit,
    formData: budgetFormData,
    handleClose: budgetHandleClose,
    handleSubmit: budgetHandleSubmit,
    handleChange: budgetHandleChange,
    open: budgetOpen,
  } = useBudgeting();

  const {
    allExpenses,
    adminExpenses,
    expenses,
    loading: expenseLoading,
    meta: expenseMeta,
    page: expensePage,
    setPage: setExpensePage,
    handleOpen: handleExpenseOpen,
    search: expenseSearch,
    setSearch: setExpenseSearch,
    filterMonth: expenseFilterMonth,
    setFilterMonth: setExpenseFilterMonth,
    filterYear: expenseFilterYear,
    setFilterYear: setExpenseFilterYear,
    getMonthByNumber: getExpenseMonthByNumber,
    setLimit: setExpenseLimit,
    limit: expenseLimit,
    setSelectedMonth: setExpenseSelectedMonth,
  } = useExpenses();

  useEffect(() => {
    dispatch(fetchBudgets({ location: currentLoc }));
    dispatch(fetchExpenses({ location: currentLoc }));
    dispatch(fetchReimbursements({ location: currentLoc }));
  }, [dispatch, currentLoc]);

  const totalPendingReimbursed =
    reimbursements
      ?.filter((item) => !item?.isReimbursed)
      .reduce(
        (acc, reimbursement) =>
          acc + Number(reimbursement?.expense?.fromReimbursement || 0),
        0
      ) || 0;

  const totalReimbursed =
    reimbursements
      ?.filter((item) => item?.isReimbursed)
      .reduce(
        (acc, reimbursement) =>
          acc + Number(reimbursement?.expense?.fromReimbursement || 0),
        0
      ) || 0;

  const totalExpenses =
    adminExpenses.reduce((acc, b) => acc + Number(b?.amount), 0) +
    allExpenses.reduce((acc, b) => acc + Number(b?.amount), 0);
  const totalAllocated =
    allBudgets?.reduce((acc, b) => acc + Number(b?.allocatedAmount), 0) || 0;

  // Get days in selected month
  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const parseDate = (dateString) => {
    if (!dateString) return null;

    try {
      if (dateString.includes("T")) {
        const date = new Date(dateString);
        return new Date(
          date.getUTCFullYear(),
          date.getUTCMonth(),
          date.getUTCDate()
        );
      }

      if (dateString.includes("-")) {
        const [year, month, day] = dateString.split("-").map(Number);
        return new Date(year, month - 1, day);
      }

      return new Date(dateString);
    } catch (error) {
      console.warn("Invalid date:", dateString, error);
      return null;
    }
  };

  const isDateInSelectedMonth = (date, selectedMonth, selectedYear) => {
    if (!date) return false;
    const dateMonth = date.getMonth();
    const dateYear = date.getFullYear();
    return dateMonth === selectedMonth && dateYear === selectedYear;
  };

  const getDailyAreaChartData = () => {
    const daysInMonth = getDaysInMonth(selectedMonth, selectedYear);
    const dailyData = [];

    for (let day = 1; day <= daysInMonth; day++) {
      dailyData.push({
        day: day.toString(),
        date: `${selectedYear}-${String(selectedMonth + 1).padStart(
          2,
          "0"
        )}-${String(day).padStart(2, "0")}`,
        displayDate: `${day}/${selectedMonth + 1}/${selectedYear}`,
        fromAllocation: 0,
        fromReimbursement: 0,
        totalAmount: 0,
      });
    }

    const monthlyExpenses =
      allExpenses?.filter((expense) => {
        const expenseDate = parseDate(expense.date);
        return isDateInSelectedMonth(expenseDate, selectedMonth, selectedYear);
      }) || [];

    monthlyExpenses.forEach((expense) => {
      const expenseDate = parseDate(expense.date);
      if (!expenseDate) return;

      const day = expenseDate.getDate();
      const dayIndex = day - 1;

      if (dailyData[dayIndex]) {
        const fromAllocation = Number(expense.fromAllocation || 0);
        const fromReimbursement = Number(expense.fromReimbursement || 0);
        const totalAmount = Number(expense.amount || 0);

        dailyData[dayIndex].fromAllocation += fromAllocation;
        dailyData[dayIndex].fromReimbursement += fromReimbursement;
        dailyData[dayIndex].totalAmount += totalAmount;
      }
    });

    return dailyData;
  };

  const dailyAreaChartData = getDailyAreaChartData();

  const budgetStats = [
    {
      title: "Total Allocated",
      value: `₹${totalAllocated.toLocaleString()}`,
      icon: <AccountBalanceIcon />,
      color: "#3b82f6",
      subtitle: "Total budget allocation",
    },
    {
      title: "Total Expenses",
      value: `₹${totalExpenses.toLocaleString()}`,
      color: "#ef4444",
      icon: <MonetizationOnIcon />,
      subtitle: "Allocated expenses",
    },
    {
      title: "To Be Reimbursed",
      value: `₹${totalPendingReimbursed.toLocaleString()}`,
      icon: <CreditCardIcon />,
      color: "#f59e0b",
      subtitle: "Pending funds",
    },
    {
      title: "Total Reimbursed",
      value: `₹${totalReimbursed.toLocaleString()}`,
      icon: <BusinessIcon />,
      color: "#10b981",
      subtitle: "Reimbursed funds",
    },
  ];

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        duration: 0.5,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
      },
    },
  };

  return (
    <DashboardContainer
      sx={{
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2, sm: 3, md: 4 },
      }}
    >
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <GradientTypography variant="h4" sx={{ mb: 1 }}>
            Admin Dashboard
          </GradientTypography>
          <Typography variant="h6" sx={{ color: "#64748b", fontWeight: 400 }}>
            Overview of budgets, expenses, and reimbursements
          </Typography>
        </Box>

        {/* Stats Grid */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {budgetStats.map((stat, index) => (
            <Grid item xs={12} sm={6} lg={3} key={index}>
              <motion.div variants={itemVariants}>
                <DashboardCard>
                  <CardContent sx={{ p: 3 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 36,
                          height: 36,
                          borderRadius: 12,
                          backgroundColor: `${stat.color}15`,
                          color: stat.color,
                        }}
                      >
                        {stat.icon}
                      </Box>
                      <Box sx={{ textAlign: "right" }}>
                        <Typography
                          variant="caption"
                          sx={{
                            color: "#64748b",
                            fontSize: "0.75rem",
                            display: "block",
                          }}
                        >
                          {stat.title}
                        </Typography>
                      </Box>
                    </Box>
                    <Typography
                      variant="h4"
                      sx={{
                        color: "#1e293b",
                        fontWeight: 700,
                        fontSize: "1.75rem",
                        mb: 0.5,
                      }}
                    >
                      {stat.value}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: "#94a3b8", fontSize: "0.875rem" }}
                    >
                      {stat.subtitle}
                    </Typography>
                  </CardContent>
                </DashboardCard>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* Chart Section */}
        <motion.div variants={itemVariants}>
          <ChartCard sx={{ mb: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 3,
                  flexWrap: "wrap",
                  gap: 2,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 600, color: "#1e293b" }}
                >
                  Expense Overview - {months[selectedMonth]} {selectedYear}
                </Typography>
                <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
                  <FormControl size="small" sx={{ minWidth: 140 }}>
                    <InputLabel sx={{ fontFamily: '"Poppins", sans-serif' }}>
                      Month
                    </InputLabel>
                    <StyledSelect
                      value={selectedMonth}
                      label="Month"
                      onChange={(e) => setSelectedMonth(e.target.value)}
                    >
                      {months.map((month, index) => (
                        <MenuItem
                          key={month}
                          value={index}
                          sx={{ fontFamily: '"Poppins", sans-serif' }}
                        >
                          {month}
                        </MenuItem>
                      ))}
                    </StyledSelect>
                  </FormControl>
                  <FormControl size="small" sx={{ minWidth: 100 }}>
                    <InputLabel sx={{ fontFamily: '"Poppins", sans-serif' }}>
                      Year
                    </InputLabel>
                    <StyledSelect
                      value={selectedYear}
                      label="Year"
                      onChange={(e) => setSelectedYear(e.target.value)}
                    >
                      {years.map((year) => (
                        <MenuItem
                          key={year}
                          value={year}
                          sx={{ fontFamily: '"Poppins", sans-serif' }}
                        >
                          {year}
                        </MenuItem>
                      ))}
                    </StyledSelect>
                  </FormControl>
                </Stack>
              </Box>

              <Box sx={{ width: "100%", height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyAreaChartData}>
                    <defs>
                      <linearGradient
                        id="colorAllocation"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#3b82f6"
                          stopOpacity={0.6}
                        />
                        <stop
                          offset="95%"
                          stopColor="#3b82f6"
                          stopOpacity={0.1}
                        />
                      </linearGradient>
                      <linearGradient
                        id="colorReimbursement"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#f59e0b"
                          stopOpacity={0.6}
                        />
                        <stop
                          offset="95%"
                          stopColor="#f59e0b"
                          stopOpacity={0.1}
                        />
                      </linearGradient>
                      <linearGradient
                        id="colorTotal"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#10b981"
                          stopOpacity={0.5}
                        />
                        <stop
                          offset="95%"
                          stopColor="#10b981"
                          stopOpacity={0.05}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="day"
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      label={{
                        value: "Days",
                        position: "insideBottom",
                        offset: -5,
                        style: {
                          fill: "#64748b",
                          fontFamily: '"Poppins", sans-serif',
                        },
                      }}
                    />
                    <YAxis
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      tickFormatter={(value) => `₹${value.toLocaleString()}`}
                    />
                    <Tooltip
                      formatter={(value, name) => {
                        const formattedValue = `₹${Number(
                          value
                        ).toLocaleString()}`;
                        const labelMap = {
                          fromAllocation: "From Allocation",
                          fromReimbursement: "From Reimbursement",
                          totalAmount: "Total Amount",
                        };
                        return [formattedValue, labelMap[name] || name];
                      }}
                      labelFormatter={(label, payload) => {
                        if (
                          payload &&
                          payload[0] &&
                          payload[0].payload.displayDate
                        ) {
                          return `Date: ${payload[0].payload.displayDate}`;
                        }
                        return `Day: ${label}`;
                      }}
                      contentStyle={{
                        backgroundColor: "white",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                        fontFamily: '"Poppins", sans-serif',
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="fromAllocation"
                      stackId="1"
                      stroke="#3b82f6"
                      fill="url(#colorAllocation)"
                      name="From Allocation"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="fromReimbursement"
                      stackId="1"
                      stroke="#f59e0b"
                      fill="url(#colorReimbursement)"
                      name="From Reimbursement"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="totalAmount"
                      stackId="1"
                      stroke="#10b981"
                      fill="url(#colorTotal)"
                      name="Total Amount"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={3}
                justifyContent="center"
                sx={{ mt: 3, flexWrap: "wrap" }}
              >
                <LegendItem color="#3b82f6">
                  <div className="legend-dot" />
                  <Typography className="legend-text">
                    From Allocation
                  </Typography>
                </LegendItem>
                <LegendItem color="#f59e0b">
                  <div className="legend-dot" />
                  <Typography className="legend-text">
                    From Reimbursement
                  </Typography>
                </LegendItem>
                <LegendItem color="#10b981">
                  <div className="legend-dot" />
                  <Typography className="legend-text">Total Amount</Typography>
                </LegendItem>
              </Stack>
            </CardContent>
          </ChartCard>
        </motion.div>

        {/* Tabs Section */}
        <motion.div variants={itemVariants}>
          <Box sx={{ mb: 3 }}>
            <TabButtonsWithReport
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              budgets={allBudgets}
              expenses={allExpenses}
            />
          </Box>
        </motion.div>

        {/* Tables Section */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === "budget" && (
              <>
                <BudgetTable
                  showPagination
                  limit={budgetLimit}
                  setLimit={setBudgetLimit}
                  budgets={budgets}
                  loading={budgetLoading}
                  meta={budgetMeta}
                  page={budgetPage}
                  setPage={setBudgetPage}
                  search={budgetSearch}
                  setSearch={setBudgetSearch}
                  filterMonth={budgetFilterMonth}
                  setFilterMonth={setBudgetFilterMonth}
                  filterYear={budgetFilterYear}
                  setFilterYear={setBudgetFilterYear}
                  getMonthByNumber={getBudgetMonthByNumber}
                  handleOpen={handleBudgetOpen}
                />
                <EditBudgetModal
                  open={budgetOpen}
                  handleClose={budgetHandleClose}
                  formData={budgetFormData}
                  handleChange={budgetHandleChange}
                  handleSubmit={budgetHandleSubmit}
                />
              </>
            )}
            {activeTab === "expense" && (
              <ExpenseTable
                limit={expenseLimit}
                setLimit={setExpenseLimit}
                expenses={expenses}
                loading={expenseLoading}
                meta={expenseMeta}
                page={expensePage}
                setPage={setExpensePage}
                search={expenseSearch}
                setSearch={setExpenseSearch}
                filterMonth={expenseFilterMonth}
                setFilterMonth={setExpenseFilterMonth}
                filterYear={expenseFilterYear}
                setFilterYear={setExpenseFilterYear}
                getMonthByNumber={getExpenseMonthByNumber}
                handleOpen={handleExpenseOpen}
                setSelectedMonth={setExpenseSelectedMonth}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </DashboardContainer>
  );
};

export default AdminDashboard;
