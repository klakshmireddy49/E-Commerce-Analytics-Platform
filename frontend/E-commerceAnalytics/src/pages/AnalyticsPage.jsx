import React, { useEffect, useState, useMemo, useCallback } from "react";
import { api } from "../api";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
  LabelList,
  Legend
} from "recharts";

const EVENT_ORDER = ["VIEW", "ADD_TO_CART", "CLICK", "PURCHASE"];

function prettyLabel(type) {
  return type
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value || 0));
}

function exportDashboardCSV({
  summary,
  eventsByType,
  revenueLastHour,
  conversionRate,
  revenueTimeline,
  topProducts
}) {
  const rows = [];

  // Summary metrics
  rows.push(["DASHBOARD SUMMARY"]);
  rows.push(["Metric", "Value"]);
  rows.push(["Total Events", summary?.totalEvents ?? 0]);
  rows.push(["Total Purchases", summary?.totalPurchases ?? 0]);
  rows.push(["Total Revenue", summary?.totalRevenue ?? 0]);
  rows.push(["Unique Users", summary?.uniqueUsers ?? 0]);
  rows.push(["Revenue Last Hour", revenueLastHour ?? 0]);
  rows.push(["Conversion Rate (%)", conversionRate ?? 0]);

  // Event distribution
  rows.push([]);
  rows.push(["EVENT DISTRIBUTION"]);
  rows.push(["Event Type", "Count"]);

  Object.entries(eventsByType || {}).forEach(([type, count]) => {
    rows.push([type, count]);
  });

  // Revenue timeline
  rows.push([]);
  rows.push(["REVENUE TIMELINE"]);
  rows.push(["Time", "Revenue"]);

  (revenueTimeline || []).forEach((item) => {
    rows.push([item.time, item.revenue]);
  });

  // Top products
  rows.push([]);
  rows.push(["TOP PERFORMING PRODUCTS"]);
  rows.push(["Product ID", "Total Purchases", "Total Revenue"]);

  (topProducts || []).forEach((product) => {
    rows.push([
      product.productId,
      product.totalPurchases,
      product.totalRevenue
    ]);
  });

  // Convert data into CSV format
  const csvContent = rows
    .map((row) =>
      row.map((value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`
      ).join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "ecommerce_analytics_report.csv";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

function AnalyticsPage() {
  const [summary, setSummary] = useState(null);
  const [eventsByType, setEventsByType] = useState(null);
  const [revenueLastHour, setRevenueLastHour] = useState(0);
  const [conversionRate, setConversionRate] = useState(0);
  const [revenueTimeline, setRevenueTimeline] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  // Starting time of the current dashboard analytics session
const [sessionStart, setSessionStart] = useState(() => {
  const savedSession = sessionStorage.getItem("analyticsSessionStart");

  if (savedSession) {
    return Number(savedSession);
  }

  const newSession = Date.now();
  sessionStorage.setItem("analyticsSessionStart", String(newSession));

  return newSession;
});

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedStartDate, setAppliedStartDate] = useState("");
  const [appliedEndDate, setAppliedEndDate] = useState("");

  // Fetch dashboard information
  const fetchMetrics = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

     const dateParams = {
  start_date: appliedStartDate || undefined,
  end_date: appliedEndDate || undefined,
  session_start: sessionStart
};

      const [
        summaryRes,
        eventsRes,
        revenueRes,
        timelineRes,
        conversionRes,
        productsRes
      ] = await Promise.all([
        api.get("/metrics/summary", { params: dateParams }),
        api.get("/metrics/events-by-type", { params: dateParams }),
        api.get("/metrics/revenue/last-hour", {
  params: { session_start: sessionStart }
}),
        api.get("/metrics/revenue/timeline", { params: dateParams }),
        api.get("/metrics/conversion-rate", { params: dateParams }),
        api.get("/metrics/top-products", { params: dateParams })
      ]);

      setSummary(summaryRes.data);
      setEventsByType(eventsRes.data);
      setRevenueLastHour(revenueRes.data.revenueLastHour);
      setRevenueTimeline(timelineRes.data);
      setConversionRate(conversionRes.data.conversionRate);
      setTopProducts(productsRes.data);
      setLastUpdated(new Date());

    } catch (error) {
      console.error("Failed to load metrics:", error);
      alert("Failed to load metrics. Please check the Python backend.");
    } finally {
      setLoading(false);
    }
 }, [appliedStartDate, appliedEndDate, sessionStart]);

  // Load metrics when dashboard opens or date filter changes
  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  // Automatic refresh every 5 seconds
  useEffect(() => {
    if (!autoRefresh) return;

    const intervalId = setInterval(() => {
      fetchMetrics(false);
    }, 5000);

    return () => clearInterval(intervalId);
  }, [autoRefresh, fetchMetrics]);

  // Apply date filter
  const handleApplyFilter = () => {
    if (startDate && endDate && startDate > endDate) {
      alert("Start date cannot be after end date.");
      return;
    }

    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
  };

  // Clear date filter
  const handleClearFilter = () => {
    setStartDate("");
    setEndDate("");
    setAppliedStartDate("");
    setAppliedEndDate("");
  };

  // Reset all dashboard selections
const handleResetDashboard = () => {
  setStartDate("");
  setEndDate("");
  setAppliedStartDate("");
  setAppliedEndDate("");
  setAutoRefresh(false);

  const newSession = Date.now();

  sessionStorage.setItem(
    "analyticsSessionStart",
    String(newSession)
  );

  setSessionStart(newSession);
};
  // Prepare event chart data
  const eventChartData = useMemo(() => {
    if (!eventsByType) return [];

    return EVENT_ORDER.map((type) => ({
      type: prettyLabel(type),
      rawType: type,
      count: Number(eventsByType[type] || 0)
    }));
  }, [eventsByType]);

  const hasAnyEvents = eventChartData.some(
    (item) => item.count > 0
  );

  const hasDateFilter = appliedStartDate || appliedEndDate;

  const timelineTitle = hasDateFilter
    ? "Revenue Timeline (Selected Period)"
    : "Revenue Timeline (Last 1 Hour)";

  const timelineDescription = hasDateFilter
    ? "Purchase revenue grouped by day for the selected date range."
    : "Purchase revenue over the last hour, grouped into 5-minute intervals.";

  return (
    <div className="analytics-dashboard">

      {/* DASHBOARD INTRODUCTION */}
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">ANALYTICS OVERVIEW</span>
          <h2>Admin Analytics Dashboard</h2>
          <p>
            Monitor customer activity, purchases and revenue
            across your e-commerce platform.
          </p>
        </div>

        <div className="dashboard-status">
          <span className="status-dot"></span>
          Analytics Dashboard
        </div>
      </div>

      {/* DATE FILTER */}
      <section className="filter-panel">
        <div className="section-heading">
          <div className="section-icon">📅</div>
          <div>
            <h3>Filter Analytics by Date</h3>
            <p>Select a date range to explore your business performance.</p>
          </div>
        </div>

        <div className="filter-controls">
          <div className="date-field">
            <label htmlFor="start-date">Start Date</label>
            <input
              id="start-date"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>

          <div className="date-field">
            <label htmlFor="end-date">End Date</label>
            <input
              id="end-date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>

          <button
            className="primary-button"
            onClick={handleApplyFilter}
          >
            Apply Filter
          </button>

          <button
            className="secondary-button"
            onClick={handleClearFilter}
          >
            Clear Filter
          </button>
        </div>

        <p className="filter-hint">
          Leave both dates empty to view all-time summary metrics.
        </p>

        {hasDateFilter && (
          <div className="active-filter">
            <span>Active period:</span>
            {appliedStartDate || "Beginning"} — {appliedEndDate || "Today"}
          </div>
        )}
      </section>

      {/* REFRESH CONTROLS */}
      <div className="refresh-toolbar">
        <button
          className="refresh-button"
          onClick={() => fetchMetrics(true)}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "↻ Refresh Dashboard"}
        </button>

        {/* RESET DASHBOARD BUTTON */}
        <button
          className="secondary-button"
          onClick={handleResetDashboard}
          disabled={loading}
        >
          ↺ Reset Dashboard
        </button>

        {/* EXPORT CSV BUTTON */}
        <button
          className="primary-button"
          onClick={() =>
            exportDashboardCSV({
              summary,
              eventsByType,
              revenueLastHour,
              conversionRate,
              revenueTimeline,
              topProducts
            })
          }
          disabled={!summary || loading}
        >
          ↓ Export CSV
        </button>

        <label className="auto-refresh-control">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(event) => setAutoRefresh(event.target.checked)}
          />
          Auto refresh every 5 seconds
        </label>

        {lastUpdated && (
          <span className="last-updated">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </span>
        )}
      </div>

      {loading && !summary && (
        <div className="loading-message">
          Loading your analytics...
        </div>
      )}

      {/* KEY METRICS */}
      {summary && (
        <section className="metrics-section">
          <div className="section-title-row">
            <div>
              <span className="dashboard-eyebrow">PERFORMANCE</span>
              <h3>Key Metrics</h3>
            </div>

            <span className="metrics-period">
              {hasDateFilter ? "Selected period" : "All-time overview"}
            </span>
          </div>

          <div className="metric-grid">

            <div className="metric-card metric-blue">
              <div className="metric-top">
                <span className="metric-icon">📊</span>
                <span className="metric-label">Total Events</span>
              </div>
              <div className="metric-value">
                {summary.totalEvents}
              </div>
              <div className="metric-description">
                Customer interactions
              </div>
            </div>

            <div className="metric-card metric-green">
              <div className="metric-top">
                <span className="metric-icon">🛒</span>
                <span className="metric-label">Total Purchases</span>
              </div>
              <div className="metric-value">
                {summary.totalPurchases}
              </div>
              <div className="metric-description">
                Completed orders
              </div>
            </div>

            <div className="metric-card metric-orange">
              <div className="metric-top">
                <span className="metric-icon">💰</span>
                <span className="metric-label">Total Revenue</span>
              </div>
              <div className="metric-value metric-currency">
                {formatCurrency(summary.totalRevenue)}
              </div>
              <div className="metric-description">
                Revenue in selected period
              </div>
            </div>

            <div className="metric-card metric-purple">
              <div className="metric-top">
                <span className="metric-icon">👥</span>
                <span className="metric-label">Unique Users</span>
              </div>
              <div className="metric-value">
                {summary.uniqueUsers}
              </div>
              <div className="metric-description">
                Based on unique user IDs
              </div>
            </div>

            <div className="metric-card metric-teal">
              <div className="metric-top">
                <span className="metric-icon">⏱️</span>
                <span className="metric-label">Revenue (Last Hour)</span>
              </div>
              <div className="metric-value metric-currency">
                {formatCurrency(revenueLastHour)}
              </div>
              <div className="metric-description">
                Purchases in the last 60 minutes
              </div>
            </div>

            <div className="metric-card metric-blue">
              <div className="metric-top">
                <span className="metric-icon">📈</span>
                <span className="metric-label">Conversion Rate</span>
              </div>

              <div className="metric-value">
                {Number(conversionRate).toFixed(2)}%
              </div>

              <div className="metric-description">
                Purchases compared to product views
              </div>
            </div>

          </div>
        </section>
      )}

      {/* EVENT DISTRIBUTION CHART */}
      <section className="chart-section">
        <div className="chart-heading">
          <div>
            <span className="dashboard-eyebrow">CUSTOMER ACTIVITY</span>
            <h3>User Journey: Events by Type</h3>
            <p>Understand how customers interact with your products.</p>
          </div>

          <span className="chart-tag">EVENT DISTRIBUTION</span>
        </div>

        {!hasAnyEvents && !loading && (
          <div className="empty-state">
            <span>📈</span>
            <h4>No event data available</h4>
            <p>
              Visit the Shop page and interact with products
              to see analytics here.
            </p>
          </div>
        )}

        {hasAnyEvents && (
          <>
            <div className="chart-container event-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={eventChartData}
                  layout="vertical"
                  margin={{ top: 10, right: 40, left: 25, bottom: 10 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#e8edf5"
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                  />

                  <YAxis
                    dataKey="type"
                    type="category"
                    width={100}
                    tick={{ fill: "#475569", fontSize: 12 }}
                  />

                  <Tooltip
                    cursor={{ fill: "#f1f5f9" }}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 5px 18px rgba(15,23,42,0.08)"
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="count"
                    name="Event Count"
                    fill="#2563eb"
                    radius={[0, 7, 7, 0]}
                    barSize={30}
                  >
                    <LabelList
                      dataKey="count"
                      position="right"
                      formatter={(value) => value === 0 ? "" : value}
                      fill="#334155"
                      fontSize={12}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="event-summary">
              {eventChartData.map((item) => (
                <div className="event-summary-item" key={item.rawType}>
                  <span className="event-summary-name">
                    {item.type}
                  </span>
                  <strong>{item.count}</strong>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* REVENUE TIMELINE */}
      <section className="chart-section">
        <div className="chart-heading">
          <div>
            <span className="dashboard-eyebrow">REVENUE ANALYSIS</span>
            <h3>{timelineTitle}</h3>
            <p>{timelineDescription}</p>
          </div>

          <span className="chart-tag">PURCHASE REVENUE</span>
        </div>

        {!revenueTimeline || revenueTimeline.length === 0 ? (
          <div className="empty-state">
            <span>💰</span>
            <h4>No revenue data available</h4>
            <p>Purchase revenue will appear here when available.</p>
          </div>
        ) : (
          <div className="chart-container revenue-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={revenueTimeline}
                margin={{ top: 15, right: 25, left: 15, bottom: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e8edf5"
                />

                <XAxis
                  dataKey="time"
                  tick={{ fill: "#64748b", fontSize: 12 }}
                />

                <YAxis
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  tickFormatter={(value) => `₹${value}`}
                />

                <Tooltip
                  formatter={(value) => [formatCurrency(value), "Revenue"]}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 5px 18px rgba(15,23,42,0.08)"
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#16a34a"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#16a34a" }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* TOP PERFORMING PRODUCTS */}
      <section className="chart-section">
        <div className="chart-heading">
          <div>
            <span className="dashboard-eyebrow">PRODUCT PERFORMANCE</span>
            <h3>Top Performing Products</h3>
            <p>Products ranked by total purchase revenue.</p>
          </div>

          <span className="chart-tag">TOP 10 PRODUCTS</span>
        </div>

        {topProducts.length === 0 ? (
          <div className="empty-state">
            <span>🛍️</span>
            <h4>No purchase data available</h4>
            <p>Product rankings will appear after purchases.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left"
            }}>
              <thead>
                <tr>
                  <th style={{ padding: "14px" }}>Rank</th>
                  <th style={{ padding: "14px" }}>Product ID</th>
                  <th style={{ padding: "14px" }}>Total Purchases</th>
                  <th style={{ padding: "14px" }}>Total Revenue</th>
                </tr>
              </thead>

              <tbody>
                {topProducts.map((product, index) => (
                  <tr key={product.productId}>
                    <td style={{ padding: "14px" }}>
                      #{index + 1}
                    </td>
                    <td style={{ padding: "14px" }}>
                      {product.productId}
                    </td>
                    <td style={{ padding: "14px" }}>
                      {product.totalPurchases}
                    </td>
                    <td style={{ padding: "14px", fontWeight: "600" }}>
                      {formatCurrency(product.totalRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="dashboard-footer">
        Real-Time E-Commerce Analytics Platform
      </div>

    </div>
  );
}

export default AnalyticsPage;