"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Copy,
  Clock3,
  ExternalLink,
  Filter,
  LayoutDashboard,
  MoreHorizontal,
  PackageCheck,
  Search,
  ShoppingBag,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

const demoOrders = [
  { id: "ORD-1048", customer: "Maya Chen", email: "maya.chen@email.com", item: "Canvas Weekender", quantity: 1, total: "$128.00", status: "Paid", source: "Summer drop", time: "Today, 10:42 AM", initials: "MC", color: "coral", address: "18 Folsom Street, San Francisco, CA" },
  { id: "ORD-1047", customer: "Jordan Williams", email: "jordan.w@email.com", item: "Linen Shirt / Moss", quantity: 2, total: "$156.00", status: "Processing", source: "Instagram bio", time: "Today, 9:18 AM", initials: "JW", color: "teal", address: "3201 Grand Avenue, Oakland, CA" },
  { id: "ORD-1046", customer: "Sofia Ramirez", email: "sofia.r@email.com", item: "Everyday Tote", quantity: 1, total: "$74.00", status: "Shipped", source: "Creator link", time: "Yesterday, 4:05 PM", initials: "SR", color: "sun", address: "84 Valencia Street, San Francisco, CA" },
  { id: "ORD-1045", customer: "Ethan Park", email: "ethan.park@email.com", item: "Studio Mug Set", quantity: 1, total: "$42.00", status: "Paid", source: "Spring sale", time: "Yesterday, 1:27 PM", initials: "EP", color: "blue", address: "640 Hayes Street, San Francisco, CA" },
  { id: "ORD-1044", customer: "Amara Okafor", email: "amara.o@email.com", item: "Canvas Weekender", quantity: 1, total: "$128.00", status: "Cancelled", source: "Summer drop", time: "Mon, 11:14 AM", initials: "AO", color: "plum", address: "12 Pine Street, Berkeley, CA" },
  { id: "ORD-1043", customer: "Noah Thompson", email: "noah.t@email.com", item: "Linen Shirt / Moss", quantity: 1, total: "$78.00", status: "Shipped", source: "Email campaign", time: "Mon, 8:51 AM", initials: "NT", color: "green", address: "410 Castro Street, Mountain View, CA" },
];

const statusFilters = ["All orders", "Paid", "Processing", "Shipped", "Cancelled"];

function StatusPill({ status }) {
  return <span className={`status-pill status-${status.toLowerCase()}`}><span className="status-dot" />{status}</span>;
}

export default function Home() {
  const [orders, setOrders] = useState(demoOrders);
  const [activeStatus, setActiveStatus] = useState("All orders");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(orders[0].id);
  const [linkCopied, setLinkCopied] = useState(false);
  const [orderNotice, setOrderNotice] = useState("");

  async function enableNotifications() {
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    window.dispatchEvent(new Event("linkcart:enable-push"));
  }

  function playOrderSound() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const audioContext = new AudioContextClass();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.frequency.value = 740;
    oscillator.type = "sine";
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, audioContext.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.35);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.35);
    oscillator.addEventListener("ended", () => audioContext.close());
  }

  async function copyOrderFormLink() {
    await navigator.clipboard.writeText(`${window.location.origin}/order`);
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 1800);
  }

  useEffect(() => {
    async function loadOrders() {
      const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
      if (!data?.length) return;
      setOrders(data.map((order) => ({
        id: order.order_number,
        customer: order.customer_name,
        email: order.customer_email,
        item: order.product_name,
        quantity: order.quantity,
        total: `$${Number(order.total).toFixed(2)}`,
        status: order.status,
        source: order.source,
        time: new Date(order.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
        initials: order.customer_name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
        color: "teal",
        address: order.shipping_address || "Address not provided",
      })));
    }
    loadOrders();
  }, []);

  useEffect(() => {
    function handleNewOrder(event) {
      const customerName = event.detail?.customerName || event.data?.customerName || "A customer";
      setOrderNotice(`You have got another order from ${customerName}`);
      playOrderSound();
      window.setTimeout(() => setOrderNotice(""), 5000);
    }
    const channel = "BroadcastChannel" in window ? new BroadcastChannel("linkcart-orders") : null;
    channel?.addEventListener("message", handleNewOrder);
    window.addEventListener("linkcart:new-order", handleNewOrder);
    return () => {
      channel?.close();
      window.removeEventListener("linkcart:new-order", handleNewOrder);
    };
  }, []);

  const visibleOrders = useMemo(() => orders.filter((order) => {
    const matchesStatus = activeStatus === "All orders" || order.status === activeStatus;
    const text = `${order.id} ${order.customer} ${order.item} ${order.source}`.toLowerCase();
    return matchesStatus && text.includes(query.toLowerCase());
  }), [activeStatus, orders, query]);

  const selectedOrder = orders.find((order) => order.id === selectedId) || visibleOrders[0] || orders[0];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Sparkles size={16} /></span><span>linkcart</span></div>
        <div className="workspace-switcher"><span className="workspace-avatar">S</span><span><strong>Studio Supply</strong><small>Personal store</small></span><ChevronDown size={15} /></div>
        <nav className="primary-nav">
          <a className="nav-item active" href="#orders"><LayoutDashboard size={18} />Overview</a>
          <a className="nav-item" href="#orders"><ShoppingBag size={18} />Orders <span className="nav-count">24</span></a>
          <a className="nav-item" href="#links"><ExternalLink size={18} />Selling links</a>
          <a className="nav-item" href="#customers"><Users size={18} />Customers</a>
        </nav>
        <div className="nav-label">Manage</div>
        <nav className="primary-nav">
          <a className="nav-item" href="#products"><PackageCheck size={18} />Products</a>
          <a className="nav-item" href="#analytics"><span className="chart-icon">↗</span>Analytics</a>
        </nav>
        <div className="sidebar-bottom"><a className="nav-item" href="#help"><CircleHelp size={18} />Help center</a><div className="user-row"><span className="user-avatar">AL</span><span><strong>Alex Lee</strong><small>Owner</small></span><MoreHorizontal size={17} /></div></div>
      </aside>

      <main className="main-content" id="orders">
        <header className="topbar"><div className="breadcrumbs">Overview <span>/</span> <b>Orders</b></div><div className="top-actions"><button className="icon-button" aria-label="Enable order notifications" title="Enable order notifications" onClick={enableNotifications}><Bell size={19} /><i /></button><button className="avatar-button">AL</button></div></header>
        <div className="content-wrap">
          <section className="page-heading"><div><p className="eyebrow">ORDER DESK <span>•</span> AUGUST 28, 2026</p><h1>All orders</h1><p className="subheading">Every purchase made through your selling links, in one place.</p></div><div className="form-link-actions"><div className="form-link-box"><ExternalLink size={14} /><a href="/order">{typeof window === "undefined" ? "/order" : `${window.location.host}/order`}</a><button type="button" onClick={copyOrderFormLink} aria-label="Copy order form link" title="Copy order form link">{linkCopied ? <span className="copied-label">Copied</span> : <Copy size={15} />}</button></div><a className="outline-button" href="/order"><ArrowUpRight size={16} />Open form</a></div></section>
          <section className="stats-grid"><div className="stat-card"><div className="stat-icon coral-bg"><ClipboardList size={19} /></div><div><span>Total orders</span><strong>24</strong><small className="up">↑ 12.5% <em>vs last month</em></small></div></div><div className="stat-card"><div className="stat-icon teal-bg"><Clock3 size={19} /></div><div><span>Awaiting fulfillment</span><strong>8</strong><small>3 due today</small></div></div><div className="stat-card"><div className="stat-icon yellow-bg"><Truck size={19} /></div><div><span>Revenue this month</span><strong>$2,840</strong><small className="up">↑ 8.2% <em>vs last month</em></small></div></div><div className="stat-card"><div className="stat-icon blue-bg"><ExternalLink size={19} /></div><div><span>Active links</span><strong>6</strong><small>Across 3 channels</small></div></div></section>

          <section className="orders-panel"><div className="panel-header"><div><h2>Recent orders</h2><p>Track and manage your latest link purchases.</p></div><button className="filter-button"><Filter size={16} /> Filters <span>2</span></button></div>
            <div className="toolbar"><div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search orders, customers..." /></div><div className="status-tabs">{statusFilters.map((status) => <button key={status} className={activeStatus === status ? "tab active" : "tab"} onClick={() => setActiveStatus(status)}>{status}{status === "All orders" && <span className="tab-number">24</span>}</button>)}</div></div>
            <div className="table-wrap"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>ITEM</th><th>FROM LINK</th><th>AMOUNT</th><th>STATUS</th><th> </th></tr></thead><tbody>{visibleOrders.map((order) => <tr key={order.id} className={selectedOrder.id === order.id ? "selected" : ""} onClick={() => setSelectedId(order.id)}><td><strong className="order-id">{order.id}</strong><small>{order.time}</small></td><td><div className="customer-cell"><span className={`customer-avatar ${order.color}`}>{order.initials}</span><span><strong>{order.customer}</strong><small>{order.email}</small></span></div></td><td><strong>{order.item}</strong><small>{order.quantity} item{order.quantity > 1 ? "s" : ""}</small></td><td><span className="link-source"><span className="link-dot" />{order.source}</span></td><td><strong>{order.total}</strong></td><td><StatusPill status={order.status} /></td><td><button className="row-menu" aria-label={`More options for ${order.id}`}><MoreHorizontal size={18} /></button></td></tr>)}</tbody></table>{visibleOrders.length === 0 && <div className="empty-state">No orders match your search.</div>}</div>
            <div className="panel-footer"><span>Showing <b>{visibleOrders.length}</b> of 24 orders</span><div><button className="pagination" disabled>←</button><button className="pagination current">1</button><button className="pagination">2</button><button className="pagination">3</button><button className="pagination">→</button></div></div>
          </section>
          <p className="secure-note"><span>✦</span> Payments are processed securely through Linkcart checkout.</p>
        </div>
      </main>
      <aside className="detail-panel"><div className="detail-top"><span className="eyebrow">ORDER DETAILS</span><button className="row-menu" aria-label="More order options"><MoreHorizontal size={19} /></button></div><div className="detail-heading"><div><h2>{selectedOrder.id}</h2><p>{selectedOrder.time}</p></div><StatusPill status={selectedOrder.status} /></div><div className="detail-section"><h3>Customer</h3><div className="detail-customer"><span className={`customer-avatar ${selectedOrder.color}`}>{selectedOrder.initials}</span><div><strong>{selectedOrder.customer}</strong><p>{selectedOrder.email}</p></div></div><p className="address">{selectedOrder.address}</p></div><div className="detail-section"><h3>Order summary</h3><div className="product-line"><div className="product-thumb"><ShoppingBag size={20} /></div><div><strong>{selectedOrder.item}</strong><p>Quantity: {selectedOrder.quantity}</p></div><strong>{selectedOrder.total}</strong></div><div className="total-line"><span>Total paid</span><strong>{selectedOrder.total}</strong></div></div><div className="detail-section"><h3>Source link</h3><div className="source-card"><div className="source-icon"><ExternalLink size={16} /></div><div><strong>{selectedOrder.source}</strong><p>linkcart.co/studio/{selectedOrder.source.toLowerCase().replaceAll(" ", "-")}</p></div><ArrowUpRight size={16} /></div></div><button className="primary-button"><Truck size={17} />Manage fulfillment</button></aside>
      {orderNotice && <div className="order-notice" role="status"><span className="notice-icon"><Bell size={16} /></span><span><strong>New order</strong><small>{orderNotice}</small></span></div>}
    </div>
  );
}
