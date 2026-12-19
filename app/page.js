"use client";
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import PackagesManager from "./PackagesManager";
import WeddingAgendaManager from "./WeddingAgendaManager";
import PriceGuideManager from "./PriceGuideManager";

// Country list mapping with flags and labels
const COUNTRIES = [
  { code: "Local", name: "Local Sri Lanka", flag: "🇱🇰" },
  { code: "Australia", name: "Australia", flag: "🇦🇺" },
  { code: "United Kingdom", name: "United Kingdom", flag: "🇬🇧" },
  { code: "United States", name: "United States", flag: "🇺🇸" },
  { code: "Canada", name: "Canada", flag: "🇨🇦" },
  { code: "New Zealand", name: "New Zealand", flag: "🇳🇿" },
  { code: "UAE (Dubai)", name: "UAE (Dubai)", flag: "🇦🇪" },
  { code: "Singapore", name: "Singapore", flag: "🇸🇬" },
  { code: "Italy", name: "Italy", flag: "🇮🇹" },
  { code: "France", name: "France", flag: "🇫🇷" },
  { code: "Japan", name: "Japan", flag: "🇯🇵" },
  { code: "Qatar", name: "Qatar", flag: "🇶🇦" },
  { code: "Oman", name: "Qatar", flag: "🇴🇲" },
  { code: "Saudi Arabia", name: "Saudi Arabia", flag: "🇸🇦" },
  { code: "China", name: "China", flag: "🇨🇳" },
  { code: "Bahrain", name: "Bahrain", flag: "🇧🇭" },
  { code: "Iran", name: "Iran", flag: "🇮🇷" },
  { code: "Iraq", name: "Iraq", flag: "🇮🇶" },
  { code: "Israel", name: "Israel", flag: "🇮🇱" },
  { code: "Kuwait", name: "Kuwait", flag: "🇰🇼" },
  { code: "Lebanon", name: "Lebanon", flag: "🇱🇧" },
  { code: "Yemen", name: "Yemen", flag: "🇾🇪" },
  { code: "Italy", name: "Italy", flag: "🇮🇹" },
  { code: "Malaysia", name: "Malaysia", flag: "🇲🇾" },
];

const WindowsFlagFix = () => (
  <style jsx global>{`
    @keyframes toastProgress {
      from {
        width: 100%;
      }
      to {
        width: 0%;
      }
    }
    .calendar-premium .rbc-calendar {
      font-family: inherit;
    }

    .calendar-premium .rbc-toolbar {
      margin-bottom: 16px;
      gap: 10px;
      flex-wrap: wrap;
    }

    .calendar-premium .rbc-toolbar button {
      border: 1px solid #d1fae5;
      background: #ecfdf5;
      color: #047857;
      border-radius: 12px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 800;
      transition: all 0.2s ease;
    }

    .calendar-premium .rbc-toolbar button:hover,
    .calendar-premium .rbc-toolbar button.rbc-active {
      background: #059669;
      color: white;
      border-color: #059669;
    }

    .calendar-premium .rbc-toolbar-label {
      font-size: 18px;
      font-weight: 900;
      color: #064e3b;
    }

    .calendar-premium .rbc-month-view,
    .calendar-premium .rbc-time-view,
    .calendar-premium .rbc-agenda-view {
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      overflow: hidden;
    }

    .calendar-premium .rbc-header {
      padding: 10px;
      font-size: 12px;
      font-weight: 900;
      color: #065f46;
      background: #ecfdf5;
    }

    .calendar-premium .rbc-date-cell {
      padding: 6px;
      font-size: 12px;
      font-weight: 700;
    }

    .calendar-premium .rbc-today {
      background: #ecfdf5;
    }

    .calendar-premium .rbc-event {
      background: linear-gradient(135deg, #059669, #10b981);
      border: none;
      border-radius: 10px;
      padding: 3px 7px;
      font-size: 11px;
      font-weight: 800;
      box-shadow: 0 4px 10px rgba(5, 150, 105, 0.25);
    }

    .calendar-premium .rbc-event:hover {
      filter: brightness(1.05);
      transform: scale(1.01);
    }

    .calendar-premium .rbc-off-range-bg {
      background: #f9fafb;
    }
    @media (max-width: 768px) {
      .calendar-premium {
        overflow-x: auto;
        overflow-y: auto;
      }

      .calendar-premium .rbc-toolbar {
        align-items: stretch;
      }

      .calendar-premium .rbc-toolbar-label {
        width: 100%;
        text-align: center;
        font-size: 15px;
        margin: 6px 0;
      }

      .calendar-premium .rbc-btn-group {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
      }

      .calendar-premium .rbc-toolbar button {
        padding: 7px 10px;
        font-size: 11px;
      }

      .calendar-premium .rbc-event {
        font-size: 10px;
        padding: 2px 5px;
      }
    }
  `}</style>
);

// High-End Premium Custom Interactive Popover Dropdown
const StatusDropdown = ({ currentStatus, onStatusChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  const buttonRef = useRef(null);

  const toggleDropdown = (e) => {
    e.stopPropagation();
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const scrollY = window.scrollY || window.pageYOffset;

      // Calculate if there is space below, if not, open upwards
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < 160;

      setMenuStyle({
        position: "fixed",
        top: openUpward ? rect.top - 165 : rect.bottom + 5,
        left: rect.left,
        width: rect.width,
        zIndex: 9999,
      });
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (buttonRef.current && !buttonRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const statuses = [
    {
      value: "Inquiry",
      label: "Inquiry",
      icon: "📋",
      dotColor: "bg-blue-500",
      hoverStyle: "hover:bg-blue-50/60 text-blue-900",
    },
    {
      value: "Confirmed",
      label: "Confirmed",
      icon: "💍",
      dotColor: "bg-amber-500",
      hoverStyle: "hover:bg-amber-50/60 text-amber-900",
    },
    {
      value: "Completed",
      label: "Completed",
      icon: "✨",
      dotColor: "bg-emerald-500",
      hoverStyle: "hover:bg-emerald-50/60 text-emerald-900",
    },
  ];

  const getBadgeStyle = () => {
    switch (currentStatus) {
      case "Confirmed":
        return "bg-amber-50 text-amber-800 border-amber-200/70 hover:bg-amber-100/60";
      case "Completed":
        return "bg-emerald-50 text-emerald-800 border-emerald-200/70 hover:bg-emerald-100/60";
      default:
        return "bg-blue-50 text-blue-800 border-blue-200/70 hover:bg-blue-100/60";
    }
  };

  return (
    <div className="relative inline-block text-left" ref={buttonRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center justify-between gap-2 shadow-sm transition-all duration-200 min-w-[108px] active:scale-95 ${getBadgeStyle()}`}
      >
        <div className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${statuses.find((s) => s.value === currentStatus)?.dotColor}`}
          />
          <span>{currentStatus}</span>
        </div>
      </button>

      {isOpen && (
        <div
          className="w-40 rounded-2xl bg-white/95 backdrop-blur-md shadow-[0_12px_30px_rgba(0,0,0,0.12)] border border-gray-100/80 p-1.5 space-y-0.5 animate-menu-up"
          style={menuStyle}
        >
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2.5 py-1 select-none">
            Change Status
          </div>
          {statuses.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => {
                onStatusChange(s.value);
                setIsOpen(false);
              }}
              className={`w-full text-left px-2.5 py-2 text-xs font-semibold rounded-xl transition-all duration-150 flex items-center justify-between ${s.hoverStyle}`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${s.dotColor}`} />
                <span>{s.label}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const localizer = momentLocalizer(moment);

const SERVICE_TYPE_OPTIONS = [
  "Full wedding planning",
  "Partial wedding planning",
  "Wedding day coordination",
  "Wedding agenda making",
  "Home coming planning",
  "Engagement planning",
  "Pre-shoot planning",
  "Bride to be planning",
  "Proposal planning",
  "Corporate events planning",
  "Birthday events planning",
  "Other events planning",
];

const MAIN_WEDDING_SERVICES = [
  "Full wedding planning",
  "Partial wedding planning",
  "Wedding day coordination",
  "Wedding agenda making",
];

const requiresSeparateDate = (service) =>
  !MAIN_WEDDING_SERVICES.includes(service);

// Get the separate function date for additional services
const getServiceDateLabel = (item, service) => {
  if (!requiresSeparateDate(service)) {
    return "";
  }

  let dates = {};

  try {
    dates =
      typeof item.service_dates === "string"
        ? JSON.parse(item.service_dates || "{}")
        : item.service_dates || {};
  } catch {
    dates = {};
  }

  const date = dates[service];

  if (!date) {
    return "";
  }

  return ` (${date})`;
};

const ServiceDatePicker = ({ service, value, onChange }) => {
  if (!requiresSeparateDate(service)) {
    return null;
  }

  return (
    <div className="w-full">
      <input
        type="date"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        title={`${service} function date`}
        aria-label={`${service} function date`}
        className="w-full min-w-0 p-2.5 border border-gray-300 rounded-xl text-xs bg-white outline-none focus:ring-2 focus:ring-fuchsia-300"
      />
    </div>
  );
};

const DRAFT_KEY = "chathu_inquiry_draft";

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [data, setData] = useState([]);
  const [calendarRecords, setCalendarRecords] = useState([]);
  const [deletedRecords, setDeletedRecords] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tappedCountry, setTappedCountry] = useState(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedCalendarEvent, setSelectedCalendarEvent] = useState(null);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [manualCalendarDate, setManualCalendarDate] = useState("");
  const [isServiceDropdownOpen, setIsServiceDropdownOpen] = useState(false);
  const [isSecondServiceDropdownOpen, setIsSecondServiceDropdownOpen] =
    useState(false);
  const [isFilterServiceDropdownOpen, setIsFilterServiceDropdownOpen] =
    useState(false);
  const [currentSLTime, setCurrentSLTime] = useState("");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [selectedRemark, setSelectedRemark] = useState(null);
  const [tabLoading, setTabLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
  });
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  // Desktop sidebar visibility
const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [vendors, setVendors] = useState([]);
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [vendorForm, setVendorForm] = useState({
    id: null,
    name: "",
    service: "",
    contact_number: "",
    location: "",
    remarks: "",
  });

  const [vendorCommissions, setVendorCommissions] = useState([]);
  const [isCommissionModalOpen, setIsCommissionModalOpen] = useState(false);
  const [vendorNameSearch, setVendorNameSearch] = useState("");
  const [isVendorNameDropdownOpen, setIsVendorNameDropdownOpen] =
    useState(false);
  const [customerNameSearch, setCustomerNameSearch] = useState("");
  const [isCustomerNameDropdownOpen, setIsCustomerNameDropdownOpen] =
    useState(false);

  const [commissionForm, setCommissionForm] = useState({
    vendor_id: "",
    vendor_name: "",
    customer_name: "",
    service: "",
    vendor_package_price: "",
    commission_type: "percentage",
    commission_value: "",
    commission_amount: "",
    remarks: "",
  });
  const [vendorLoading, setVendorLoading] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerRecord, setSelectedCustomerRecord] = useState(null);
  const [vendorSearch, setVendorSearch] = useState("");
  const [vendorSection, setVendorSection] = useState("vendors");
  const [paymentSearch, setPaymentSearch] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [paymentTransactions, setPaymentTransactions] = useState([]);
  const [highlightedRecordId, setHighlightedRecordId] = useState(null);

  // Row highlighting for Master Control Sheet and Budget Planner
  const [highlightedMasterItemId, setHighlightedMasterItemId] = useState(null);
  const [highlightedBudgetItemId, setHighlightedBudgetItemId] = useState(null);
  // Drag and drop row reordering
  const draggedRowRef = useRef(null);
  const [dragOverRow, setDragOverRow] = useState(null);

  const [expandedMobileRecordId, setExpandedMobileRecordId] = useState(null);
  const [selectedInvoiceItem, setSelectedInvoiceItem] = useState(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const invoiceRef = useRef(null);
  const [clearPaymentsOnSave, setClearPaymentsOnSave] = useState(false);
  const [statusManuallyChanged, setStatusManuallyChanged] = useState(false);
  const [hotels, setHotels] = useState([]);

  const [isHotelDropdownOpen, setIsHotelDropdownOpen] = useState(false);

  const [isHotel2DropdownOpen, setIsHotel2DropdownOpen] = useState(false);
  const [whatsAppReminderModal, setWhatsAppReminderModal] = useState({
    show: false,
    customer: null,
    message: "",
  });
  const [isAppBusy, setIsAppBusy] = useState(false);
  const [showAppLoader, setShowAppLoader] = useState(false);
  const loadingCountRef = useRef(0);
  const loadingTimerRef = useRef(null);

  const [statusPopup, setStatusPopup] = useState({
    show: false,
    status: "",
    message: "",
  });

  const [bookingMessagePopup, setBookingMessagePopup] = useState({
    show: false,
    customerName: "",
    message: "",
  });

  const [masterChecklistWeddingId, setMasterChecklistWeddingId] = useState("");

  // Searchable wedding dropdown - Master Control Sheet
  const [masterWeddingSearch, setMasterWeddingSearch] = useState("");
  const [masterWeddingDropdownOpen, setMasterWeddingDropdownOpen] =
    useState(false);

  const [masterChecklistItems, setMasterChecklistItems] = useState([]);
  const [masterSummaryPopup, setMasterSummaryPopup] = useState({
    show: false,
    customerName: "",
    message: "",
  });
  const [masterChecklistStatusFilter, setMasterChecklistStatusFilter] =
    useState([]);
  const [masterChecklistDeadlineFilter, setMasterChecklistDeadlineFilter] =
    useState("");
  const [showDeadlineReminder, setShowDeadlineReminder] = useState(true);

  // Floating horizontal scrollbar for Master Control Sheet
  const masterTableScrollRef = useRef(null);
  const masterFloatingScrollRef = useRef(null);

  const [masterScrollInfo, setMasterScrollInfo] = useState({
    visible: false,
    left: 0,
    width: 0,
    contentWidth: 0,
  });

  const [masterChecklistLoading, setMasterChecklistLoading] = useState(false);
  const [masterChecklistSaving, setMasterChecklistSaving] = useState(false);
  const [expandedMasterChecklistItemId, setExpandedMasterChecklistItemId] =
    useState(null);

  const [newChecklistItem, setNewChecklistItem] = useState({
    item_name: "",
    subitems: "",
    remarks: "",
    status: "Not Started",
    responsible: "",
    deadline: "",

    vendor_company: "",
    vendor_contact: "",

    full_amount: "",

    advance_payment_done: false,
    advance_payment_amount: "",
    advance_payment_date: "",

    full_payment_done: false,
    full_payment_date: "",
  });

  // Vendor Contact Sheets
  const [vendorContactWeddingId, setVendorContactWeddingId] = useState("");

  const [vendorContactWeddingSearch, setVendorContactWeddingSearch] =
    useState("");

  const [
    vendorContactWeddingDropdownOpen,
    setVendorContactWeddingDropdownOpen,
  ] = useState(false);

  // Wedding Budget Planner
  const [budgetWeddingId, setBudgetWeddingId] = useState("");

  // Searchable wedding dropdown - Budget Planner
  const [budgetWeddingSearch, setBudgetWeddingSearch] = useState("");
  const [budgetWeddingDropdownOpen, setBudgetWeddingDropdownOpen] =
    useState(false);

  const [budgetItems, setBudgetItems] = useState([]);
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [budgetSaving, setBudgetSaving] = useState(false);

  const [expandedBudgetItemId, setExpandedBudgetItemId] = useState(null);

  const [newBudgetItem, setNewBudgetItem] = useState({
    item_name: "",
    subitems: "",
    remarks: "",
    estimated_amount: "",
    actual_amount: "",
    paid_amount: "",
    due_date: "",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  const [isWeddingAlertModalOpen, setIsWeddingAlertModalOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [filters, setFilters] = useState({
    weddingDate: "",
    weddingDateFrom: "",
    weddingDateTo: "",
    weddingMonth: "",
    serviceType: [],
    weddingType: "",
    status: "",
  });

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    id: null,
    name: "",
    type: "soft",
  });

  const startAppLoading = () => {
    loadingCountRef.current += 1;

    if (loadingCountRef.current === 1) {
      setIsAppBusy(true);

      loadingTimerRef.current = window.setTimeout(() => {
        setShowAppLoader(true);
      });
    }
  };

  const stopAppLoading = () => {
    loadingCountRef.current = Math.max(loadingCountRef.current - 1, 0);

    if (loadingCountRef.current === 0) {
      if (loadingTimerRef.current) {
        window.clearTimeout(loadingTimerRef.current);
        loadingTimerRef.current = null;
      }

      setShowAppLoader(false);
      setIsAppBusy(false);
    }
  };

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current) {
        window.clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  const handleTabChange = (tab) => {
    if (tab === activeTab || tabLoading || isAppBusy) return;

    setTabLoading(true);
    setActiveTab(tab);
  };

  const [formData, setFormData] = useState({
    id: null,
    couple_name: "",
    wedding_date: "",
    hotel: "",
    service_type: [],
    wedding_type: "One day",
    guest_count: "",
    function_time: "",

    wedding_date_2: "",
    hotel_2: "",
    service_type_2: [],
    guest_count_2: "",
    function_time_2: "",
    contact_no: "",
    bridesmaid_option: "",
    package_price: 0,
    discount_rate: 0,
    agreed_price: 0,
    advance_paid: 0,
    status: "Inquiry",
    remarks: "",
    country: "Local",
    advance_paid_date: "",
    paid_amount: 0,
    paid_date: "",
    new_payment: "",
    discount_type: "percentage",
    transport_cost: "",
    service_prices: {},
    service_discounts: {},
    service_dates: {},
  });

  const API_URL = "/api/inquiries";

  useEffect(() => {
  setMounted(true);

  // Restore desktop sidebar preference
  try {
    const savedSidebarState = localStorage.getItem(
      "chathu_desktop_sidebar_open",
    );

    if (savedSidebarState !== null) {
      setIsDesktopSidebarOpen(savedSidebarState === "true");
    }
  } catch (error) {
    console.error("Unable to restore sidebar preference:", error);
  }

  let cancelled = false;

    const checkSession = async () => {
      try {
        const response = await fetch("/api/auth", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!cancelled) {
          setIsLoggedIn(response.ok);
        }
      } catch (error) {
        if (!cancelled) {
          setIsLoggedIn(false);
        }
      } finally {
        if (!cancelled) {
          setAuthChecking(false);
        }
      }
    };

    checkSession();

    const savedTrash = localStorage.getItem("chathu_trash_bin");

    if (savedTrash) {
      try {
        setDeletedRecords(JSON.parse(savedTrash));
      } catch {
        localStorage.removeItem("chathu_trash_bin");
      }
    }

    return () => {
      cancelled = true;
    };
  }, []);

  // Rolling session timeout based on actual user activity.
  useEffect(() => {
    if (!mounted || !isLoggedIn) return;

    const SESSION_CHECK_INTERVAL = 15000;
    const SESSION_RENEW_INTERVAL = 15000;

    let cancelled = false;
    let checking = false;
    let renewing = false;
    let sessionExpired = false;

    let lastRenewalTime = 0;
    let pendingActivity = false;
    let renewalTimer = null;

    // Handle expired or invalid sessions.
    const expireSession = () => {
      if (cancelled || sessionExpired) return;

      sessionExpired = true;

      setIsLoggedIn(false);
      setLoginData({ username: "", password: "" });

      setLoginError("Your session has expired. Please log in again.");

      // Clear sensitive dashboard data.
      setData([]);
      setCalendarRecords([]);
      setPaymentTransactions([]);
      setHotels([]);
      setVendors([]);
      setVendorCommissions([]);
      setMasterChecklistItems([]);
      setBudgetItems([]);

      setActivePage("dashboard");
      setIsMobileSidebarOpen(false);
    };

    // Verify the session without extending its expiration.
    const checkActiveSession = async () => {
      if (cancelled || checking || renewing || sessionExpired) {
        return;
      }

      checking = true;

      try {
        const response = await fetch("/api/auth", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (cancelled) return;

        if (response.status === 401) {
          expireSession();
        }
      } catch (error) {
        // Temporary connection failures should not log out users.
        console.error("Session verification failed:", error);
      } finally {
        checking = false;
      }
    };

    // Extend the server session only after real user activity.
    const renewSession = async () => {
      if (cancelled || sessionExpired || renewing || !pendingActivity) {
        return;
      }

      renewing = true;
      pendingActivity = false;
      lastRenewalTime = Date.now();

      try {
        const response = await fetch("/api/auth", {
          method: "PATCH",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (cancelled) return;

        if (response.status === 401) {
          expireSession();
          return;
        }

        if (!response.ok) {
          pendingActivity = true;

          console.error("Session renewal failed:", response.status);
        }
      } catch (error) {
        pendingActivity = true;
        console.error("Session renewal failed:", error);
      } finally {
        renewing = false;

        if (!cancelled && !sessionExpired && pendingActivity) {
          scheduleRenewal();
        }
      }
    };

    // Limit renewal requests to avoid unnecessary API calls.
    const scheduleRenewal = () => {
      if (cancelled || sessionExpired || renewing || renewalTimer !== null) {
        return;
      }

      const elapsed = Date.now() - lastRenewalTime;

      const delay = Math.max(0, SESSION_RENEW_INTERVAL - elapsed);

      renewalTimer = window.setTimeout(() => {
        renewalTimer = null;
        renewSession();
      }, delay);
    };

    // Detect genuine user interactions.
    const handleUserActivity = (event) => {
      if (
        cancelled ||
        sessionExpired ||
        document.visibilityState !== "visible" ||
        !event.isTrusted
      ) {
        return;
      }

      pendingActivity = true;
      scheduleRenewal();
    };

    const activityEvents = [
      "pointerdown",
      "pointermove",
      "keydown",
      "input",
      "wheel",
      "touchstart",
      "touchmove",
    ];

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, handleUserActivity, {
        passive: true,
        capture: true,
      });
    });

    // Check immediately after login.
    checkActiveSession();

    // Background checks verify the session but do not renew it.
    const interval = window.setInterval(
      checkActiveSession,
      SESSION_CHECK_INTERVAL,
    );

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkActiveSession();
      }
    };

    const handleOnline = () => {
      checkActiveSession();

      if (pendingActivity) {
        scheduleRenewal();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    window.addEventListener("focus", checkActiveSession);
    window.addEventListener("online", handleOnline);

    // Remove timers and listeners on logout or unmount.
    return () => {
      cancelled = true;

      window.clearInterval(interval);

      if (renewalTimer !== null) {
        window.clearTimeout(renewalTimer);
      }

      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, handleUserActivity, true);
      });

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      window.removeEventListener("focus", checkActiveSession);

      window.removeEventListener("online", handleOnline);
    };
  }, [mounted, isLoggedIn]);

  // MASTER CONTROL SHEET - FLOATING HORIZONTAL SCROLLBAR
  useEffect(() => {
    if (activePage !== "masterControl") return;

    const table = masterTableScrollRef.current;
    const floating = masterFloatingScrollRef.current;

    if (!table) return;

    const updateScrollbar = () => {
      const rect = table.getBoundingClientRect();

      const hasHorizontalOverflow = table.scrollWidth > table.clientWidth + 1;

      const isTableInView = rect.top < window.innerHeight && rect.bottom > 0;

      const isDesktop = window.innerWidth >= 768;

      setMasterScrollInfo({
        visible: hasHorizontalOverflow && isTableInView && isDesktop,
        left: Math.max(0, rect.left),
        width: Math.min(rect.width, window.innerWidth - Math.max(0, rect.left)),
        contentWidth: table.scrollWidth,
      });
    };

    const syncFromTable = () => {
      if (masterFloatingScrollRef.current) {
        masterFloatingScrollRef.current.scrollLeft = table.scrollLeft;
      }
    };

    const resizeObserver = new ResizeObserver(updateScrollbar);

    resizeObserver.observe(table);

    if (table.firstElementChild) {
      resizeObserver.observe(table.firstElementChild);
    }

    table.addEventListener("scroll", syncFromTable);
    window.addEventListener("scroll", updateScrollbar, {
      passive: true,
    });
    window.addEventListener("resize", updateScrollbar);

    updateScrollbar();
    syncFromTable();

    return () => {
      resizeObserver.disconnect();
      table.removeEventListener("scroll", syncFromTable);
      window.removeEventListener("scroll", updateScrollbar);
      window.removeEventListener("resize", updateScrollbar);
    };
  }, [
    activePage,
    masterChecklistWeddingId,
    masterChecklistLoading,
    masterChecklistItems.length,
  ]);

  useEffect(() => {
    const updateSLTime = () => {
      const now = new Date();

      const isMobile = window.innerWidth < 768;

      const sriLankaTime = now.toLocaleString("en-LK", {
        timeZone: "Asia/Colombo",
        year: isMobile ? undefined : "numeric",
        month: "short",
        day: "numeric",
        weekday: isMobile ? undefined : "short",
        hour: "2-digit",
        minute: "2-digit",
        second: isMobile ? undefined : "2-digit",
        hour12: true,
      });

      setCurrentSLTime(sriLankaTime);
    };

    updateSLTime();

    const interval = setInterval(updateSLTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const saveTrashToStorage = (updatedTrash) => {
    setDeletedRecords(updatedTrash);
    localStorage.setItem("chathu_trash_bin", JSON.stringify(updatedTrash));
  };

  const fetchData = async () => {
    try {
      const res = await fetch(`${API_URL}?tab=all`);
      const json = await res.json();

      const trashIds = deletedRecords.map((item) => item.id);
      const nonDeletedData = json.filter((item) => !trashIds.includes(item.id));

      /*
       * Keep all non-deleted records separately for the calendar.
       * Calendar should not depend on the currently selected dashboard tab.
       */
      setCalendarRecords(nonDeletedData);

      if (activeTab === "allRecords") {
        setData(nonDeletedData);
      } else if (activeTab === "all") {
        setData(nonDeletedData.filter((item) => item.status !== "Completed"));
      } else if (activeTab === "completed") {
        setData(nonDeletedData.filter((item) => item.status === "Completed"));
      } else {
        setData(nonDeletedData);
      }
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };

  const fetchPaymentTransactions = async () => {
    try {
      const res = await fetch("/api/payments");
      const json = await res.json();

      if (Array.isArray(json)) {
        setPaymentTransactions(json);
      }
    } catch (err) {
      console.error("Error fetching payment transactions", err);
    }
  };

  const fetchHotels = async () => {
    try {
      const res = await fetch("/api/hotels");
      const json = await res.json();

      if (Array.isArray(json)) {
        setHotels(json);
      }
    } catch (error) {
      console.error("Error fetching hotels:", error);
    }
  };

  useEffect(() => {
    if (!mounted || !isLoggedIn) return;

    const loadDashboardRecords = async () => {
      if (activePage === "dashboard") {
        setTabLoading(true);
      }

      try {
        await fetchData();
      } finally {
        setTabLoading(false);
      }
    };

    loadDashboardRecords();
  }, [activeTab, mounted, isLoggedIn, deletedRecords.length]);

  useEffect(() => {
    if (!mounted || !isLoggedIn) return;

    fetchPaymentTransactions();
  }, [mounted, isLoggedIn]);

  useEffect(() => {
    if (!mounted || !isLoggedIn) return;

    fetchHotels();
  }, [mounted, isLoggedIn]);

  const saveHotelSuggestion = async (hotelName) => {
    const cleanedName = String(hotelName || "").trim();

    if (!cleanedName) return;

    try {
      const res = await fetch("/api/hotels", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: cleanedName,
        }),
      });

      const json = await res.json();

      if (!res.ok || json.success === false) {
        console.error("Hotel save failed:", json);
      }
    } catch (error) {
      console.error("Error saving hotel suggestion:", error);
    }
  };

  useEffect(() => {
    if (!mounted || !isLoggedIn || activePage !== "vendors") return;

    if (vendors.length === 0) {
      fetchVendors();
    }

    if (vendorCommissions.length === 0) {
      fetchVendorCommissions();
    }
  }, [
    activePage,
    mounted,
    isLoggedIn,
    vendors.length,
    vendorCommissions.length,
  ]);

  const triggerNotification = (msg, type = "success") => {
    setToast({ show: true, message: msg, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      4500,
    );
  };

  const toggleRecordHighlight = (id) => {
    setHighlightedRecordId((currentId) =>
      Number(currentId) === Number(id) ? null : id,
    );
  };

  const handleServiceDateChange = (service, date) => {
    if (!requiresSeparateDate(service)) return;

    setFormData((current) => {
      const updatedForm = {
        ...current,
        service_dates: {
          ...(current.service_dates || {}),
          [service]: date,
        },
      };

      if (!updatedForm.id) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(updatedForm));
      }

      return updatedForm;
    });
  };

  // Reorder items without losing existing field values
  const reorderRows = (items, sourceId, targetId) => {
    const updatedItems = [...items];

    const sourceIndex = updatedItems.findIndex(
      (item) => Number(item.id) === Number(sourceId),
    );

    const targetIndex = updatedItems.findIndex(
      (item) => Number(item.id) === Number(targetId),
    );

    if (
      sourceIndex === -1 ||
      targetIndex === -1 ||
      sourceIndex === targetIndex
    ) {
      return items;
    }

    const [movedItem] = updatedItems.splice(sourceIndex, 1);

    updatedItems.splice(targetIndex, 0, movedItem);

    return updatedItems.map((item, index) => ({
      ...item,
      sort_order: index + 1,
    }));
  };

  const canReorderRows = (type) => {
    if (type === "master") {
      return (
        !masterChecklistSaving &&
        !masterChecklistLoading &&
        masterChecklistStatusFilter.length === 0 &&
        !masterChecklistDeadlineFilter
      );
    }

    return !budgetSaving && !budgetLoading;
  };

  const handleRowDragStart = (event, type, itemId) => {
    event.stopPropagation();

    if (!canReorderRows(type)) {
      event.preventDefault();
      return;
    }

    draggedRowRef.current = {
      type,
      id: itemId,
      weddingId: type === "master" ? masterChecklistWeddingId : budgetWeddingId,
    };

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(itemId));

    const row = event.currentTarget.closest("tr");

    if (row) {
      event.dataTransfer.setDragImage(row, 30, 25);
    }
  };

  const handleRowDragOver = (event, type, itemId) => {
    const dragged = draggedRowRef.current;

    if (
      !dragged ||
      dragged.type !== type ||
      !canReorderRows(type) ||
      Number(dragged.id) === Number(itemId)
    ) {
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";

    setDragOverRow((current) => {
      if (current?.type === type && current?.id === itemId) {
        return current;
      }

      return { type, id: itemId };
    });
  };

  const handleRowDragEnd = () => {
    draggedRowRef.current = null;
    setDragOverRow(null);
  };

  const handleRowDrop = (event, type, targetId) => {
    event.preventDefault();
    event.stopPropagation();

    const dragged = draggedRowRef.current;

    handleRowDragEnd();

    const currentWeddingId =
      type === "master" ? masterChecklistWeddingId : budgetWeddingId;

    if (
      !dragged ||
      dragged.type !== type ||
      dragged.weddingId !== currentWeddingId ||
      !canReorderRows(type) ||
      Number(dragged.id) === Number(targetId)
    ) {
      return;
    }

    if (type === "master") {
      setMasterChecklistItems((current) =>
        reorderRows(current, dragged.id, targetId),
      );
    } else {
      setBudgetItems((current) => reorderRows(current, dragged.id, targetId));
    }

    triggerNotification(
      "Item moved. Click Save All to save the new order.",
      "success",
    );
  };

  const moveRowByDirection = (type, itemId, direction) => {
    if (!canReorderRows(type)) return;

    const setItems =
      type === "master" ? setMasterChecklistItems : setBudgetItems;

    setItems((current) => {
      const currentIndex = current.findIndex(
        (item) => Number(item.id) === Number(itemId),
      );

      if (currentIndex === -1) return current;

      const targetIndex = currentIndex + direction;

      if (targetIndex < 0 || targetIndex >= current.length) {
        return current;
      }

      return reorderRows(current, itemId, current[targetIndex].id);
    });
  };

  const fetchMasterChecklist = async (inquiryId) => {
    if (!inquiryId) {
      setMasterChecklistItems([]);
      return;
    }

    setMasterChecklistLoading(true);

    try {
      const res = await fetch(`/api/wedding-checklist?inquiry_id=${inquiryId}`);

      const json = await res.json();

      if (!res.ok || !Array.isArray(json)) {
        console.error("Checklist fetch failed:", json);

        triggerNotification(
          "Unable to load the Master Control Sheet.",
          "delete",
        );

        setMasterChecklistItems([]);
        return;
      }

      setMasterChecklistItems(json);
    } catch (error) {
      console.error("Checklist fetch error:", error);

      triggerNotification("Unable to load the Master Control Sheet.", "delete");

      setMasterChecklistItems([]);
    } finally {
      setMasterChecklistLoading(false);
    }
  };

  const updateMasterChecklistItem = async (item) => {
    if (masterChecklistSaving) return;

    setMasterChecklistSaving(true);

    try {
      const res = await fetch(`/api/wedding-checklist?id=${item.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item_name: item.item_name,
          subitems: item.subitems || "",
          remarks: item.remarks || "",
          status: item.status,
          responsible: item.responsible || "",
          deadline: item.deadline || "",

          vendor_company: item.vendor_company || "",
          vendor_contact: item.vendor_contact || "",

          full_amount: item.full_amount || "",

          advance_payment_done: Boolean(item.advance_payment_done),
          advance_payment_amount: item.advance_payment_done
            ? item.advance_payment_amount || ""
            : "",
          advance_payment_date: item.advance_payment_done
            ? item.advance_payment_date || ""
            : "",

          full_payment_done: Boolean(item.full_payment_done),
          full_payment_date: item.full_payment_done
            ? item.full_payment_date || ""
            : "",
        }),
      });

      const json = await res.json();

      if (!res.ok || json.success === false) {
        console.error("Checklist update failed:", json);

        triggerNotification("Checklist item could not be saved.", "delete");

        return;
      }

      triggerNotification("Checklist item updated successfully!", "success");
    } catch (error) {
      console.error("Checklist update error:", error);

      triggerNotification("Checklist item could not be saved.", "delete");
    } finally {
      setMasterChecklistSaving(false);
    }
  };

  const saveAllMasterChecklistItems = async () => {
    if (
      masterChecklistSaving ||
      !masterChecklistWeddingId ||
      masterChecklistItems.length === 0
    ) {
      return;
    }

    setMasterChecklistSaving(true);

    try {
      const results = await Promise.all(
        masterChecklistItems.map(async (item) => {
          const res = await fetch(`/api/wedding-checklist?id=${item.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              sort_order: item.sort_order ?? null,
              item_name: item.item_name,
              subitems: item.subitems || "",
              remarks: item.remarks || "",
              status: item.status,
              responsible: item.responsible || "",
              deadline: item.deadline || "",

              vendor_company: item.vendor_company || "",
              vendor_contact: item.vendor_contact || "",

              full_amount: item.full_amount || "",

              advance_payment_done: Boolean(item.advance_payment_done),
              advance_payment_amount: item.advance_payment_done
                ? item.advance_payment_amount || ""
                : "",
              advance_payment_date: item.advance_payment_done
                ? item.advance_payment_date || ""
                : "",

              full_payment_done: Boolean(item.full_payment_done),
              full_payment_date: item.full_payment_done
                ? item.full_payment_date || ""
                : "",
            }),
          });

          const json = await res.json();

          if (!res.ok || json.success === false) {
            throw new Error(json.error || `Failed to save item ${item.id}`);
          }

          return json;
        }),
      );

      if (results.length === masterChecklistItems.length) {
        triggerNotification(
          "All checklist changes saved successfully!",
          "success",
        );
      }
    } catch (error) {
      console.error("Save all checklist error:", error);

      triggerNotification(
        "Some checklist changes could not be saved.",
        "delete",
      );
    } finally {
      setMasterChecklistSaving(false);
    }
  };

  const generateMasterChecklistSummary = () => {
    if (
      !selectedMasterWedding ||
      masterChecklistLoading ||
      masterChecklistSaving ||
      masterChecklistItems.length === 0
    ) {
      return;
    }

    const formatDate = (value) => {
      if (!value) return "Not specified";

      const date = moment(String(value).slice(0, 10), "YYYY-MM-DD", true);

      return date.isValid() ? date.format("DD MMMM YYYY") : String(value);
    };

    const confirmedItems = masterChecklistItems.filter(
      (item) => item.status === "Confirmed",
    );

    const inProgressItems = masterChecklistItems.filter(
      (item) => item.status === "In Progress",
    );

    const actionRequiredItems = masterChecklistItems.filter(
      (item) => item.status === "Action Required",
    );

    const notStartedItems = masterChecklistItems.filter(
      (item) => !item.status || item.status === "Not Started",
    );

    const otherItems = masterChecklistItems.filter(
      (item) =>
        item.status &&
        ![
          "Confirmed",
          "In Progress",
          "Action Required",
          "Not Started",
        ].includes(item.status),
    );

    const totalItems = masterChecklistItems.length;

    const progress = Math.round((confirmedItems.length / totalItems) * 100);

    const formatItems = (items, showDeadline = false) => {
      if (items.length === 0) {
        return "• None";
      }

      return items
        .map((item) => {
          let text = `• ${item.item_name || "Unnamed item"}`;

          if (showDeadline && item.deadline) {
            text += `\n   Deadline: ${formatDate(item.deadline)}`;
          }

          return text;
        })
        .join("\n");
    };

    const secondDayDetails = selectedMasterWedding.wedding_date_2
      ? [
          "",
          `*Second Function Date:* ${formatDate(
            selectedMasterWedding.wedding_date_2,
          )}`,
          `*Hotel:* ${selectedMasterWedding.hotel_2 || "Not specified"}`,
        ]
      : [];

    const message = [
      "*CHATHU WEDDING PLANNERS*",
      "",
      "*💍 Wedding Planning Progress Summary*",
      "",
      `*Couple:* ${selectedMasterWedding.couple_name || "-"}`,
      `*Wedding Date:* ${formatDate(selectedMasterWedding.wedding_date)}`,
      `*Hotel:* ${selectedMasterWedding.hotel || "Not specified"}`,

      ...secondDayDetails,

      "",
      `*Updated On:* ${new Date().toLocaleDateString("en-GB", {
        timeZone: "Asia/Colombo",
        day: "2-digit",
        month: "long",
        year: "numeric",
      })}`,
      "",
      "━━━━━━━━━━━━━━━",
      "",
      "*📊 Overall Progress*",
      "",
      `Total Items: ${totalItems}`,
      `🟢 Confirmed: ${confirmedItems.length}`,
      `🟡 In Progress: ${inProgressItems.length}`,
      `🔴 Action Required: ${actionRequiredItems.length}`,
      `⚪ Not Started: ${notStartedItems.length}`,

      ...(otherItems.length ? [`Other Statuses: ${otherItems.length}`] : []),

      "",
      `*Planning Progress: ${progress}%*`,
      "",
      "━━━━━━━━━━━━━━━",
      "",
      `*✅ Confirmed / Completed (${confirmedItems.length})*`,
      "",
      formatItems(confirmedItems),
      "",
      `*🟡 In Progress (${inProgressItems.length})*`,
      "",
      formatItems(inProgressItems, true),
      "",
      `*🔴 Action Required (${actionRequiredItems.length})*`,
      "",
      formatItems(actionRequiredItems, true),
      "",
      `*⚪ Not Started (${notStartedItems.length})*`,
      "",
      formatItems(notStartedItems, true),

      ...(otherItems.length
        ? [
            "",
            `*Other Statuses (${otherItems.length})*`,
            "",
            ...otherItems.map((item) => `• ${item.item_name} — ${item.status}`),
          ]
        : []),

      "",
      "━━━━━━━━━━━━━━━",
      "",
      "Chathu Wedding Planners ❤️",
    ].join("\n");

    setMasterSummaryPopup({
      show: true,
      customerName: selectedMasterWedding.couple_name || "",
      message,
    });
  };

  const downloadMasterChecklistExcel = async () => {
    if (
      !selectedMasterWedding ||
      masterChecklistItems.length === 0 ||
      masterChecklistSaving ||
      masterChecklistLoading
    ) {
      return;
    }

    try {
      const ExcelJS = (await import("exceljs")).default;

      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Chathu Wedding Planners";
      workbook.created = new Date();

      const sheet = workbook.addWorksheet("Master Control Sheet", {
        views: [{ state: "frozen", ySplit: 7, xSplit: 2 }],
        pageSetup: {
          paperSize: 9,
          orientation: "landscape",
          fitToPage: true,
          fitToWidth: 1,
          fitToHeight: 0,
        },
      });

      const purple = "702477";
      const lightPurple = "F7EAF8";
      const white = "FFFFFF";
      const dark = "273043";
      const green = "DCFCE7";
      const yellow = "FEF3C7";
      const red = "FEE2E2";
      const gray = "F1F5F9";

      const money = "#,##0.00;[Red](#,##0.00);–";

      sheet.columns = [
        { key: "number", width: 7 },
        { key: "item", width: 38 },
        { key: "status", width: 20 },
        { key: "responsible", width: 22 },
        { key: "deadline", width: 18 },
        { key: "vendor", width: 32 },
        { key: "contact", width: 22 },
        { key: "fullAmount", width: 20 },
        { key: "advancePaid", width: 17 },
        { key: "advanceAmount", width: 21 },
        { key: "advanceDate", width: 19 },
        { key: "balance", width: 22 },
        { key: "fullPaid", width: 18 },
        { key: "fullDate", width: 19 },
        { key: "subitems", width: 38 },
        { key: "remarks", width: 38 },
      ];

      const mergeLabel = (range, value, background, color, fontSize) => {
        sheet.mergeCells(range);
        const cell = sheet.getCell(range.split(":")[0]);
        cell.value = value;
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF" + background },
        };
        cell.font = {
          name: "Aptos",
          size: fontSize,
          bold: true,
          color: { argb: "FF" + color },
        };
        cell.alignment = {
          vertical: "middle",
          horizontal: "left",
          indent: 1,
        };
      };

      mergeLabel("A1:P2", "CHATHU WEDDING PLANNERS", purple, white, 20);
      sheet.getRow(1).height = 25;
      sheet.getRow(2).height = 23;

      mergeLabel(
        "A3:P3",
        "WEDDING MASTER CONTROL SHEET",
        lightPurple,
        purple,
        14,
      );
      sheet.getRow(3).height = 32;

      mergeLabel(
        "A4:G4",
        `Couple: ${selectedMasterWedding.couple_name || "-"}`,
        white,
        dark,
        12,
      );
      mergeLabel(
        "H4:P4",
        `Wedding Date: ${selectedMasterWedding.wedding_date || "-"}`,
        white,
        dark,
        12,
      );
      mergeLabel(
        "A5:G5",
        `Hotel: ${selectedMasterWedding.hotel || "-"}`,
        white,
        dark,
        12,
      );
      mergeLabel(
        "H5:P5",
        `Service: ${selectedMasterWedding.service_type || "-"}`,
        white,
        dark,
        11,
      );

      mergeLabel(
        "A6:P6",
        `Checklist Progress: ${completedChecklistCount} / ${masterChecklistItems.length} Confirmed (${checklistProgress}%)`,
        "ECFDF5",
        "047857",
        12,
      );
      sheet.getRow(6).height = 30;

      const headers = [
        "#",
        "Item",
        "Status",
        "Responsible",
        "Deadline",
        "Vendor / Company",
        "Contact Number",
        "Full Amount (LKR)",
        "Advance Paid",
        "Advance Amount (LKR)",
        "Advance Paid Date",
        "Remaining Balance (LKR)",
        "Full Payment",
        "Full Payment Date",
        "Sub Items",
        "Remarks",
      ];

      const headerRow = sheet.getRow(7);
      headerRow.values = headers;
      headerRow.height = 42;

      headerRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF" + purple },
        };
        cell.font = {
          name: "Aptos",
          bold: true,
          color: { argb: "FF" + white },
          size: 10,
        };
        cell.alignment = {
          vertical: "middle",
          horizontal: "center",
          wrapText: true,
        };
      });

      const dateValue = (value) => {
        if (!value) return "";
        const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
        return Number.isNaN(date.getTime()) ? String(value) : date;
      };

      const safeNumber = (value) => {
        const number = Number(value);
        return Number.isFinite(number) ? Math.max(number, 0) : 0;
      };

      const safeText = (value) => {
        const text = String(value ?? "");
        return /^[=+\-@\t\r\n]/.test(text) ? "'" + text : text;
      };

      masterChecklistItems.forEach((item, index) => {
        const rowNumber = index + 8;
        const fullAmount = safeNumber(item.full_amount);
        const advanceDone = Boolean(item.advance_payment_done);
        const fullPaid = Boolean(item.full_payment_done);
        const advanceAmount = advanceDone
          ? safeNumber(item.advance_payment_amount)
          : 0;

        const row = sheet.getRow(rowNumber);

        row.values = [
          index + 1,
          safeText(item.item_name),
          item.status || "Not Started",
          safeText(item.responsible),
          dateValue(item.deadline),
          safeText(item.vendor_company),
          safeText(item.vendor_contact),
          fullAmount,
          advanceDone ? "Yes" : "No",
          advanceAmount,
          advanceDone ? dateValue(item.advance_payment_date) : "",
          {
            formula: `IF(M${rowNumber}="Yes","Fully Paid",MAX(H${rowNumber}-J${rowNumber},0))`,
            result: fullPaid
              ? "Fully Paid"
              : Math.max(fullAmount - advanceAmount, 0),
          },
          fullPaid ? "Yes" : "No",
          fullPaid ? dateValue(item.full_payment_date) : "",
          safeText(item.subitems),
          safeText(item.remarks),
        ];

        row.height = 30;

        row.eachCell({ includeEmpty: true }, (cell) => {
          cell.font = {
            name: "Aptos",
            size: 10,
            color: { argb: "FF" + dark },
          };
          cell.alignment = {
            vertical: "middle",
            wrapText: true,
          };
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: {
              argb: "FF" + (index % 2 === 0 ? white : "FAF7FB"),
            },
          };
          cell.border = {
            bottom: {
              style: "hair",
              color: { argb: "FFE5E7EB" },
            },
            right: {
              style: "hair",
              color: { argb: "FFE5E7EB" },
            },
          };
        });

        const statusCell = row.getCell(3);
        const statusColors = {
          Confirmed: [green, "166534"],
          "In Progress": [yellow, "92400E"],
          "Action Required": [red, "991B1B"],
          "Not Started": [gray, "475569"],
        };

        const [statusBg, statusText] =
          statusColors[item.status] || statusColors["Not Started"];

        statusCell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF" + statusBg },
        };
        statusCell.font = {
          bold: true,
          color: { argb: "FF" + statusText },
        };

        if (fullPaid) {
          const balanceCell = row.getCell(12);
          balanceCell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FF" + green },
          };
          balanceCell.font = {
            bold: true,
            color: { argb: "FF166534" },
          };
        }

        [8, 10, 12].forEach((column) => {
          row.getCell(column).numFmt = money;
        });

        [5, 11, 14].forEach((column) => {
          row.getCell(column).numFmt = "dd/mm/yyyy";
        });

        row.getCell(7).numFmt = "@";
        row.getCell(7).alignment = { vertical: "middle" };
      });

      const lastDataRow = 7 + masterChecklistItems.length;
      const summaryRowNumber = lastDataRow + 2;

      const summaryRow = sheet.getRow(summaryRowNumber);
      summaryRow.height = 34;

      sheet.mergeCells(`A${summaryRowNumber}:G${summaryRowNumber}`);
      summaryRow.getCell(1).value = "TOTAL WEDDING VENDOR BUDGET";

      summaryRow.getCell(8).value = {
        formula: `SUM(H8:H${lastDataRow})`,
        result: masterChecklistItems.reduce(
          (sum, item) => sum + safeNumber(item.full_amount),
          0,
        ),
      };

      summaryRow.getCell(10).value = {
        formula: `SUM(J8:J${lastDataRow})`,
        result: masterChecklistItems.reduce(
          (sum, item) =>
            sum +
            (item.advance_payment_done
              ? safeNumber(item.advance_payment_amount)
              : 0),
          0,
        ),
      };

      summaryRow.getCell(12).value = {
        formula: `SUMIF(M8:M${lastDataRow},"No",L8:L${lastDataRow})`,
        result: masterChecklistItems.reduce((sum, item) => {
          if (item.full_payment_done) return sum;
          return (
            sum +
            Math.max(
              safeNumber(item.full_amount) -
                (item.advance_payment_done
                  ? safeNumber(item.advance_payment_amount)
                  : 0),
              0,
            )
          );
        }, 0),
      };

      summaryRow.eachCell({ includeEmpty: true }, (cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF" + purple },
        };
        cell.font = {
          bold: true,
          color: { argb: "FF" + white },
          size: 11,
        };
        cell.alignment = { vertical: "middle" };
      });

      [8, 10, 12].forEach((column) => {
        summaryRow.getCell(column).numFmt = money;
      });

      sheet.autoFilter = {
        from: { row: 7, column: 1 },
        to: { row: lastDataRow, column: 16 },
      };

      sheet.printTitlesRow = "1:7";
      sheet.pageSetup.printArea = `A1:P${summaryRowNumber}`;

      const buffer = await workbook.xlsx.writeBuffer();

      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const safeName = String(selectedMasterWedding.couple_name || "Wedding")
        .replace(/[^a-zA-Z0-9 -]/g, "")
        .trim()
        .replace(/\s+/g, "_");

      link.href = url;
      link.download = `${safeName || "Wedding"}_Master_Control_Sheet.xlsx`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      triggerNotification(
        "Wedding checklist Excel downloaded successfully!",
        "success",
      );
    } catch (error) {
      console.error("Excel export error:", error);
      triggerNotification("Unable to download Excel file.", "delete");
    }
  };

  // Download empty Vendor Contact Sheet for the selected wedding
  const downloadVendorContactExcel = async (wedding, day = 1) => {
    if (!wedding) {
      triggerNotification("Please select a wedding first.", "delete");
      return;
    }

    try {
      const ExcelJS = (await import("exceljs")).default;

      const workbook = new ExcelJS.Workbook();

      workbook.creator = "Chathu Wedding Planners";
      workbook.created = new Date();

      // Wedding details
      const coupleName = String(wedding.couple_name || "Wedding").trim();

      const weddingDate =
        day === 2 ? wedding.wedding_date_2 : wedding.wedding_date;

      const hotelName = String(
        (day === 2 ? wedding.hotel_2 : wedding.hotel) || "Hotel not specified",
      ).trim();

      const formattedDate = weddingDate
        ? moment(weddingDate).isValid()
          ? moment(weddingDate).format("Do [of] MMMM YYYY")
          : String(weddingDate)
        : "Date not specified";

      // Create worksheet
      const sheet = workbook.addWorksheet("Vendor Contact List", {
        views: [
          {
            state: "frozen",
            ySplit: 5,
            showGridLines: false,
          },
        ],
        pageSetup: {
          paperSize: 9,
          orientation: "landscape",
          fitToPage: true,
          fitToWidth: 1,
          fitToHeight: 1,
          horizontalCentered: true,
          margins: {
            left: 0.25,
            right: 0.25,
            top: 0.3,
            bottom: 0.3,
            header: 0.1,
            footer: 0.1,
          },
        },
      });

      // Excel column widths
      sheet.columns = [
        { width: 6 },
        { width: 44 },
        { width: 28 },
        { width: 28 },
        { width: 26 },
        { width: 28 },
      ];

      // Professional wedding brand colour palette
      const charcoal = "FF2F2927";
      const gold = "FFB89A65";
      const darkGold = "FF92764D";
      const darkBrown = "FF443A34";
      const ivory = "FFF8F3ED";
      const champagne = "FFEEE4D5";
      const alternateRow = "FFFAF7F3";
      const white = "FFFFFFFF";
      const black = "FF2F2927";
      const borderColor = "FFE4DDD4";

      const thinBorder = {
        top: {
          style: "thin",
          color: { argb: borderColor },
        },
        left: {
          style: "thin",
          color: { argb: borderColor },
        },
        bottom: {
          style: "thin",
          color: { argb: borderColor },
        },
        right: {
          style: "thin",
          color: { argb: borderColor },
        },
      };

      // Shared professional cell formatting
      const styleCell = (
        cell,
        background = white,
        bold = false,
        horizontal = "left",
        fontSize = 11,
        fontColor = black,
      ) => {
        cell.font = {
          name: "Aptos",
          size: fontSize,
          bold,
          color: { argb: fontColor },
        };

        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: background },
        };

        cell.alignment = {
          vertical: "middle",
          horizontal,
          wrapText: true,
          indent: horizontal === "left" ? 1 : 0,
        };

        cell.border = thinBorder;
      };

      // Company branding
      sheet.mergeCells("A1:F1");

      const companyTitle = sheet.getCell("A1");

      companyTitle.value = "CHATHU WEDDING PLANNERS";

      styleCell(companyTitle, charcoal, true, "center", 22, white);

      sheet.getRow(1).height = 40;

      // Document title
      sheet.mergeCells("A2:F2");

      const documentTitle = sheet.getCell("A2");

      documentTitle.value = "VENDOR CONTACT LIST";

      styleCell(documentTitle, gold, true, "center", 14, charcoal);

      sheet.getRow(2).height = 28;

      // Couple name in uppercase
      sheet.mergeCells("A3:F3");

      const coupleTitle = sheet.getCell("A3");

      coupleTitle.value = coupleName.toUpperCase();

      styleCell(coupleTitle, ivory, true, "center", 19, charcoal);

      sheet.getRow(3).height = 34;

      // Wedding date and hotel
      sheet.mergeCells("A4:F4");

      const weddingDetails = sheet.getCell("A4");

      weddingDetails.value = `${formattedDate}  |  ${hotelName}`;

      styleCell(weddingDetails, ivory, true, "center", 12, darkBrown);

      sheet.getRow(4).height = 30;

      // Vendor table headings
      const vendorHeaders = [
        "#",
        "Description",
        "Company/Venue",
        "Contact Person",
        "Contact No.",
        "Extra Contact No.",
      ];

      const vendorHeaderRow = sheet.getRow(5);

      vendorHeaderRow.values = vendorHeaders;
      vendorHeaderRow.height = 30;

      for (let col = 1; col <= 6; col++) {
        styleCell(
          vendorHeaderRow.getCell(col),
          darkBrown,
          true,
          "center",
          11,
          white,
        );
      }

      // Fixed vendor categories
      const vendorItems = [
        "Registrar",
        "Hotel - Coordinator",
        "Photography",
        "Cinematography",
        "Salon - Bride",
        "Salon - Groom",
        "Jewellery",
        "Decorations",
        "Band - Music",
        "If it’s a Poruwa function - Ashtaka",
        "If it’s a Church function - Church",
        "Cake structure",
        "Wedding cake/Brownie or Plant",
        "Wedding Car",
        "Special Items: Dancing, singing, etc.",
        "Wedding dress - Bride side",
        "Wedding dress - Groom side",
        "Wedding Shoes - Bride side",
        "Wedding Shoes - Groom side",
        "Going away dress - Bride",
        "Going away dress - Groom",
        "Bites - Dried",
        "Liquor",
        "Groom/Bridesmaid details",
      ];

      // Generate professionally styled empty vendor rows
      vendorItems.forEach((item, index) => {
        const row = sheet.getRow(index + 6);

        row.values = [index + 1, item, "", "", "", ""];

        row.height = 25;

        const rowBackground = index % 2 === 0 ? white : alternateRow;

        for (let col = 1; col <= 6; col++) {
          const cell = row.getCell(col);

          const background =
            col === 1 ? champagne : col === 2 ? ivory : rowBackground;

          styleCell(
            cell,
            background,
            col === 2,
            col === 1 ? "center" : "left",
            11,
            col === 1 ? darkGold : black,
          );
        }

        // Preserve phone numbers including leading zeros
        row.getCell(5).numFmt = "@";
        row.getCell(6).numFmt = "@";
      });

      // Empty separator row
      const separatorRow = vendorItems.length + 6;

      sheet.getRow(separatorRow).height = 16;

      // Family contact section
      const familyHeaderRowNumber = separatorRow + 1;

      sheet.mergeCells(`B${familyHeaderRowNumber}:C${familyHeaderRowNumber}`);

      const familyHeaderRow = sheet.getRow(familyHeaderRowNumber);

      familyHeaderRow.getCell(1).value = "#";
      familyHeaderRow.getCell(2).value = "FAMILY CONTACT";
      familyHeaderRow.getCell(4).value = "NAME";
      familyHeaderRow.getCell(5).value = "CONTACT NUMBER";

      familyHeaderRow.height = 30;

      [1, 2, 4, 5].forEach((col) => {
        styleCell(
          familyHeaderRow.getCell(col),
          darkBrown,
          true,
          col === 1 ? "center" : "left",
          11,
          white,
        );
      });

      // Fixed family contact categories
      const familyItems = [
        "Groom's Father",
        "Groom's Mother",
        "Bride's Father",
        "Bride's Mother",
        "Any Cousin, Who can directly contact on wedding day",
      ];

      familyItems.forEach((item, index) => {
        const rowNumber = familyHeaderRowNumber + index + 1;

        sheet.mergeCells(`B${rowNumber}:C${rowNumber}`);

        const row = sheet.getRow(rowNumber);

        row.getCell(1).value = index + 1;
        row.getCell(2).value = item;
        row.getCell(4).value = "";
        row.getCell(5).value = "";

        row.height = index === familyItems.length - 1 ? 34 : 25;

        const rowBackground = index % 2 === 0 ? white : alternateRow;

        styleCell(row.getCell(1), champagne, false, "center", 11, darkGold);

        styleCell(row.getCell(2), ivory, true);

        styleCell(row.getCell(4), rowBackground);

        styleCell(row.getCell(5), rowBackground);

        // Preserve phone number formatting
        row.getCell(5).numFmt = "@";
      });

      // Add professional branded footer
      const lastRow = familyHeaderRowNumber + familyItems.length;

      const footerRowNumber = lastRow + 2;

      sheet.getRow(lastRow + 1).height = 12;

      sheet.mergeCells(`A${footerRowNumber}:F${footerRowNumber}`);

      const footerCell = sheet.getCell(`A${footerRowNumber}`);

      footerCell.value =
        "CHATHU WEDDING PLANNERS  |  chathuweddingplanners.com";

      styleCell(footerCell, ivory, true, "center", 10, darkGold);

      sheet.getRow(footerRowNumber).height = 28;

      // Set printable area
      sheet.pageSetup.printArea = `A1:F${footerRowNumber}`;

      // Generate editable Excel file
      const buffer = await workbook.xlsx.writeBuffer();

      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      // Generate safe filename
      const safeName = coupleName
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
        .trim()
        .replace(/\s+/g, "_");

      const safeDate = weddingDate
        ? moment(weddingDate).isValid()
          ? moment(weddingDate).format("YYYY-MM-DD")
          : "Wedding"
        : "Wedding";

      const daySuffix = day === 2 ? "_Day_2" : "";

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;

      link.download =
        `${safeName || "Wedding"}_${safeDate}` +
        `${daySuffix}_Vendor_Contact_List.xlsx`;

      document.body.appendChild(link);

      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      triggerNotification(
        "Vendor contact sheet downloaded successfully!",
        "success",
      );
    } catch (error) {
      console.error("Vendor contact sheet export error:", error);

      triggerNotification("Unable to download vendor contact sheet.", "delete");
    }
  };

  const addMasterChecklistItem = async () => {
    if (!masterChecklistWeddingId) {
      triggerNotification("Please select a wedding first.", "delete");
      return;
    }

    if (!newChecklistItem.item_name.trim()) {
      triggerNotification("Please enter the checklist item name.", "delete");
      return;
    }

    try {
      const res = await fetch("/api/wedding-checklist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inquiry_id: Number(masterChecklistWeddingId),
          item_name: newChecklistItem.item_name,
          subitems: newChecklistItem.subitems,
          remarks: newChecklistItem.remarks,
          status: newChecklistItem.status,
          responsible: newChecklistItem.responsible,
          deadline: newChecklistItem.deadline,

          vendor_company: newChecklistItem.vendor_company,
          vendor_contact: newChecklistItem.vendor_contact,

          full_amount: newChecklistItem.full_amount,

          advance_payment_done: newChecklistItem.advance_payment_done,
          advance_payment_amount: newChecklistItem.advance_payment_amount,
          advance_payment_date: newChecklistItem.advance_payment_date,

          full_payment_done: newChecklistItem.full_payment_done,
          full_payment_date: newChecklistItem.full_payment_date,
        }),
      });

      const json = await res.json();

      if (!res.ok || json.success === false) {
        console.error("Checklist add failed:", json);

        triggerNotification("Unable to add checklist item.", "delete");

        return;
      }

      setNewChecklistItem({
        item_name: "",
        subitems: "",
        remarks: "",
        status: "Not Started",
        responsible: "",
        deadline: "",

        vendor_company: "",
        vendor_contact: "",

        full_amount: "",

        advance_payment_done: false,
        advance_payment_amount: "",
        advance_payment_date: "",

        full_payment_done: false,
        full_payment_date: "",
      });

      await fetchMasterChecklist(masterChecklistWeddingId);

      triggerNotification("New checklist item added!", "success");
    } catch (error) {
      console.error("Checklist add error:", error);

      triggerNotification("Unable to add checklist item.", "delete");
    }
  };

  const deleteMasterChecklistItem = async (itemId) => {
    const shouldDelete = window.confirm(
      "Remove this item from this wedding's checklist?",
    );

    if (!shouldDelete) return;

    try {
      const res = await fetch(`/api/wedding-checklist?id=${itemId}`, {
        method: "DELETE",
      });

      const json = await res.json();

      if (!res.ok || json.success === false) {
        console.error("Checklist delete failed:", json);

        triggerNotification("Unable to remove checklist item.", "delete");

        return;
      }

      setMasterChecklistItems((current) =>
        current.filter((item) => item.id !== itemId),
      );

      triggerNotification("Checklist item removed.", "success");
    } catch (error) {
      console.error("Checklist delete error:", error);

      triggerNotification("Unable to remove checklist item.", "delete");
    }
  };

  const fetchWeddingBudget = async (weddingId) => {
    if (!weddingId) {
      setBudgetItems([]);
      return;
    }

    setBudgetLoading(true);

    try {
      const res = await fetch(`/api/wedding-budget?inquiry_id=${weddingId}`);
      const json = await res.json();

      if (!res.ok || !Array.isArray(json)) {
        throw new Error(json.detail || "Budget loading failed");
      }

      setBudgetItems(json);
    } catch (error) {
      console.error(error);
      setBudgetItems([]);
      triggerNotification("Unable to load wedding budget.", "delete");
    } finally {
      setBudgetLoading(false);
    }
  };

  const getBudgetPaymentStatus = (item) => {
    const actual = Number(item.actual_amount) || 0;
    const paid = Number(item.paid_amount) || 0;

    if (paid <= 0) return "Pending";
    if (actual > 0 && paid >= actual - 0.005) return "Paid";
    return "Partial";
  };

  const BudgetPaymentBadge = ({ item }) => {
    const status = getBudgetPaymentStatus(item);

    const styles = {
      Pending: "bg-rose-50 text-rose-700 border-rose-200",
      Partial: "bg-amber-50 text-amber-700 border-amber-200",
      Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };

    return (
      <span
        className={`inline-flex px-3 py-2 rounded-xl border text-xs font-black whitespace-nowrap ${styles[status]}`}
      >
        {status}
      </span>
    );
  };

  const changeBudgetField = (id, key, value) => {
    setBudgetItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    );
  };

  const budgetPayload = (item) => ({
    item_name: item.item_name || "",
    subitems: item.subitems || "",
    remarks: item.remarks || "",
    estimated_amount: String(item.estimated_amount ?? ""),
    actual_amount: String(item.actual_amount ?? ""),
    paid_amount: String(item.paid_amount ?? ""),
    due_date: item.due_date || "",
  });

  const saveBudgetItems = async (onlyItem = null) => {
    if (budgetSaving || !budgetWeddingId) return;

    const items = onlyItem ? [onlyItem] : budgetItems;

    if (
      !items.length ||
      items.some((item) => !String(item.item_name || "").trim())
    ) {
      triggerNotification("Every budget item needs a name.", "delete");
      return;
    }

    if (
      items.some((item) => {
        const paid = Number(item.paid_amount) || 0;
        const actual = Number(item.actual_amount) || 0;

        return (
          paid < 0 ||
          actual < 0 ||
          (item.actual_amount !== "" &&
            item.actual_amount != null &&
            paid > actual)
        );
      })
    ) {
      triggerNotification("Paid amount cannot exceed actual amount.", "delete");
      return;
    }

    setBudgetSaving(true);

    try {
      for (const item of items) {
        const res = await fetch(`/api/wedding-budget?id=${item.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...budgetPayload(item),
            ...(!onlyItem ? { sort_order: item.sort_order ?? null } : {}),
          }),
        });

        const json = await res.json();

        if (!res.ok || !json.success) {
          throw new Error(json.detail || "Save failed");
        }
      }

      triggerNotification(
        onlyItem ? "Budget item saved!" : "All budget items saved!",
        "success",
      );
    } catch (error) {
      console.error(error);
      triggerNotification("Unable to save all budget changes.", "delete");
    } finally {
      setBudgetSaving(false);
    }
  };

  const addBudgetItem = async () => {
    if (!budgetWeddingId || !newBudgetItem.item_name.trim() || budgetSaving) {
      triggerNotification("Select a wedding and enter an item name.", "delete");
      return;
    }

    const actual = Number(newBudgetItem.actual_amount) || 0;
    const paid = Number(newBudgetItem.paid_amount) || 0;

    if (
      paid < 0 ||
      actual < 0 ||
      (newBudgetItem.actual_amount !== "" && paid > actual)
    ) {
      triggerNotification("Paid amount cannot exceed actual amount.", "delete");
      return;
    }

    setBudgetSaving(true);

    try {
      const res = await fetch("/api/wedding-budget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: Number(budgetWeddingId),
          ...newBudgetItem,
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.detail || "Add failed");
      }

      setNewBudgetItem({
        item_name: "",
        subitems: "",
        remarks: "",
        estimated_amount: "",
        actual_amount: "",
        paid_amount: "",
        due_date: "",
      });

      await fetchWeddingBudget(budgetWeddingId);

      triggerNotification("Budget item added!", "success");
    } catch (error) {
      console.error(error);
      triggerNotification("Unable to add budget item.", "delete");
    } finally {
      setBudgetSaving(false);
    }
  };

  const deleteBudgetItem = async (id) => {
    if (
      budgetSaving ||
      !window.confirm("Remove this budget item from this wedding?")
    ) {
      return;
    }

    setBudgetSaving(true);

    try {
      const res = await fetch(`/api/wedding-budget?id=${id}`, {
        method: "DELETE",
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.detail || "Delete failed");
      }

      setBudgetItems((current) => current.filter((item) => item.id !== id));

      triggerNotification("Budget item removed.", "success");
    } catch (error) {
      console.error(error);
      triggerNotification("Unable to delete budget item.", "delete");
    } finally {
      setBudgetSaving(false);
    }
  };

  const downloadBudgetExcel = async () => {
    if (!selectedBudgetWedding || !budgetItems.length || budgetSaving) {
      return;
    }

    try {
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();

      const sheet = workbook.addWorksheet("Wedding Budget", {
        views: [{ state: "frozen", ySplit: 6 }],
      });

      sheet.columns = [
        { width: 8 },
        { width: 42 },
        { width: 54 },
        { width: 50 },
        { width: 24 },
        { width: 24 },
        { width: 24 },
        { width: 24 }, // Pending Amount
        { width: 20 },
        { width: 20 },
      ];

      const merged = (
        range,
        value,
        color = "702477",
        foreground = "FFFFFF",
      ) => {
        sheet.mergeCells(range);

        const cell = sheet.getCell(range.split(":")[0]);

        cell.value = value;

        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: `FF${color}` },
        };

        cell.font = {
          name: "Aptos",
          bold: true,
          color: { argb: `FF${foreground}` },
          size: 12,
        };

        cell.alignment = {
          vertical: "middle",
          indent: 1,
        };
      };

      merged("A1:J2", "CHATHU WEDDING PLANNERS - WEDDING BUDGET PLANNER");

      sheet.getRow(1).height = 26;
      sheet.getRow(2).height = 24;

      merged(
        "A3:J3",
        `Couple: ${selectedBudgetWedding.couple_name || "-"}`,
        "F7EAF8",
        "702477",
      );

      merged(
        "A4:J4",
        `Date: ${selectedBudgetWedding.wedding_date || "-"}   |   Venue: ${selectedBudgetWedding.hotel || "-"}`,
        "FFFFFF",
        "273043",
      );

      const header = sheet.getRow(6);

      header.values = [
        "#",
        "Item",
        "Sub-items",
        "Remarks",
        "Estimated Amount (LKR)",
        "Actual Amount (LKR)",
        "Paid So Far (LKR)",
        "Pending Amount (LKR)",
        "Due Date",
        "Payment Status",
      ];

      header.height = 32;

      header.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF702477" },
        };

        cell.font = {
          bold: true,
          color: { argb: "FFFFFFFF" },
        };

        cell.alignment = {
          vertical: "middle",
          wrapText: true,
        };
      });

      const excelSafe = (value) => {
        const text = String(value ?? "");

        return /^[=+\-@\t\r\n]/.test(text) ? "'" + text : text;
      };

      budgetItems.forEach((item, index) => {
        const amount =
          item.estimated_amount === "" || item.estimated_amount == null
            ? null
            : Number(item.estimated_amount);

        const row = sheet.getRow(index + 7);

        row.values = [
          index + 1,
          excelSafe(item.item_name),
          excelSafe(item.subitems),
          excelSafe(item.remarks),
          Number.isFinite(amount) ? amount : null,
          item.actual_amount === "" || item.actual_amount == null
            ? null
            : Number(item.actual_amount),

          Number(item.paid_amount) || 0,
          {
            formula: `MAX(F${index + 7}-G${index + 7},0)`,
            result: Math.max(
              0,
              (Number(item.actual_amount) || 0) -
                (Number(item.paid_amount) || 0),
            ),
          },
          item.due_date ? String(item.due_date).slice(0, 10) : "",
          getBudgetPaymentStatus(item),
        ];

        row.height = Math.max(
          30,
          Math.min(
            105,
            15 * (String(item.subitems || "").split("\n").length + 1),
          ),
        );

        row.eachCell({ includeEmpty: true }, (cell) => {
          cell.alignment = {
            vertical: "middle",
            wrapText: true,
          };

          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: {
              argb: index % 2 ? "FFFAF7FB" : "FFFFFFFF",
            },
          };

          cell.border = {
            bottom: {
              style: "hair",
              color: { argb: "FFE5E7EB" },
            },
          };
        });

        [5, 6, 7, 8].forEach((column) => {
          row.getCell(column).numFmt = "#,##0.00";
        });
      });

      const totalRow = budgetItems.length + 8;

      merged(`A${totalRow}:D${totalRow}`, "TOTAL ESTIMATED WEDDING BUDGET");

      sheet.getCell(`E${totalRow}`).value = {
        formula: `SUM(E7:E${totalRow - 2})`,
        result: budgetItems.reduce(
          (sum, item) => sum + (Number(item.estimated_amount) || 0),
          0,
        ),
      };

      sheet.getCell(`E${totalRow}`).numFmt = "#,##0.00";

      sheet.getCell(`F${totalRow}`).value = {
        formula: `SUM(F7:F${totalRow - 2})`,
        result: budgetItems.reduce(
          (sum, item) => sum + (Number(item.actual_amount) || 0),
          0,
        ),
      };

      sheet.getCell(`G${totalRow}`).value = {
        formula: `SUM(G7:G${totalRow - 2})`,
        result: budgetItems.reduce(
          (sum, item) => sum + (Number(item.paid_amount) || 0),
          0,
        ),
      };

      sheet.getCell(`H${totalRow}`).value = {
        formula: `SUM(H7:H${totalRow - 2})`,
        result: budgetItems.reduce(
          (sum, item) =>
            sum +
            Math.max(
              0,
              (Number(item.actual_amount) || 0) -
                (Number(item.paid_amount) || 0),
            ),
          0,
        ),
      };

      [6, 7, 8].forEach((column) => {
        sheet.getCell(totalRow, column).numFmt = "#,##0.00";
        sheet.getCell(totalRow, column).font = {
          bold: true,
          color: { argb: "FF702477" },
        };
      });

      sheet.getCell(`E${totalRow}`).font = {
        bold: true,
        color: { argb: "FF702477" },
      };

      sheet.getRow(totalRow).height = 32;

      // WEDDING BUDGET SUMMARY
      const summaryTitleRow = totalRow + 3;

      merged(
        `A${summaryTitleRow}:J${summaryTitleRow}`,
        "WEDDING BUDGET SUMMARY",
      );

      sheet.getRow(summaryTitleRow).height = 34;

      const summaryDetails = [
        {
          label: "TOTAL ESTIMATED BUDGET",
          sourceColumn: "E",
          result: budgetTotal,
          color: "F1F5F9",
          textColor: "334155",
        },
        {
          label: "ACTUAL SPENT TOTAL",
          sourceColumn: "F",
          result: budgetActualTotal,
          color: "FEF3C7",
          textColor: "92400E",
        },
        {
          label: "PAID SO FAR",
          sourceColumn: "G",
          result: budgetPaidTotal,
          color: "DCFCE7",
          textColor: "166534",
        },
        {
          label: "STILL TO PAY (PENDING)",
          sourceColumn: "H",
          result: budgetPendingTotal,
          color: "FFE4E6",
          textColor: "9F1239",
        },
      ];

      summaryDetails.forEach((summary, index) => {
        const rowNumber = summaryTitleRow + index + 1;

        sheet.mergeCells(`A${rowNumber}:D${rowNumber}`);
        sheet.mergeCells(`E${rowNumber}:G${rowNumber}`);
        sheet.mergeCells(`H${rowNumber}:J${rowNumber}`);

        const labelCell = sheet.getCell(`A${rowNumber}`);
        labelCell.value = summary.label;

        const amountCell = sheet.getCell(`H${rowNumber}`);
        amountCell.value = {
          formula: `${summary.sourceColumn}${totalRow}`,
          result: summary.result,
        };
        amountCell.numFmt = '"Rs. " #,##0.00';
        amountCell.alignment = {
          vertical: "middle",
          horizontal: "right",
          indent: 1,
        };

        [labelCell, amountCell].forEach((cell) => {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: `FF${summary.color}` },
          };

          cell.font = {
            name: "Aptos",
            bold: true,
            size: 12,
            color: { argb: `FF${summary.textColor}` },
          };
        });

        sheet.getRow(rowNumber).height = 34;
      });

      // Include the summary section when printing the Excel sheet
      sheet.pageSetup.printArea = `A1:J${summaryTitleRow + summaryDetails.length}`;

      sheet.autoFilter = {
        from: "A6",
        to: `J${totalRow - 2}`,
      };

      const buffer = await workbook.xlsx.writeBuffer();

      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;

      link.download = `${String(selectedBudgetWedding.couple_name || "Wedding")
        .replace(/[^a-zA-Z0-9 -]/g, "")
        .trim()
        .replace(/\s+/g, "_")}_Budget_Plan.xlsx`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      triggerNotification("Budget Excel downloaded!", "success");
    } catch (error) {
      console.error(error);

      triggerNotification("Unable to download budget Excel.", "delete");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "status") {
      setStatusManuallyChanged(true);
    }

    const updatedForm = {
      ...formData,
      [name]: value,
    };

    if (name === "wedding_type" && value === "One day") {
      updatedForm.wedding_date_2 = "";
      updatedForm.hotel_2 = "";
      updatedForm.service_type_2 = [];
      updatedForm.guest_count_2 = "";
      updatedForm.function_time_2 = "";

      setIsSecondServiceDropdownOpen(false);
    }

    if (
      name === "package_price" ||
      name === "discount_rate" ||
      name === "discount_type" ||
      name === "transport_cost"
    ) {
      const packagePrice = parseFloat(updatedForm.package_price) || 0;
      const discountValue = parseFloat(updatedForm.discount_rate) || 0;
      const transportCost = parseFloat(updatedForm.transport_cost) || 0;

      let agreedPrice = packagePrice;

      if (updatedForm.discount_type === "percentage") {
        agreedPrice = packagePrice - (packagePrice * discountValue) / 100;
      } else {
        agreedPrice = packagePrice - discountValue;
      }

      updatedForm.agreed_price = Math.max(agreedPrice, 0) + transportCost;
    }

    if (name === "advance_paid") {
      const advancePaidRaw = updatedForm.advance_paid;

      const existingPartialTotal = paymentTransactions
        .filter((p) => Number(p.inquiry_id) === Number(updatedForm.id))
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

      if (advancePaidRaw === "") {
        updatedForm.paid_amount =
          existingPartialTotal > 0 ? existingPartialTotal : "";
      } else {
        const advancePaid = parseFloat(advancePaidRaw) || 0;
        updatedForm.paid_amount = advancePaid + existingPartialTotal;
      }
    }

    if (name === "new_payment") {
      const advancePaid = parseFloat(updatedForm.advance_paid) || 0;

      const existingPartialTotal = paymentTransactions
        .filter((p) => Number(p.inquiry_id) === Number(updatedForm.id))
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

      const newPayment = parseFloat(value) || 0;

      updatedForm.paid_amount = advancePaid + existingPartialTotal + newPayment;
    }

    const agreedPrice = parseFloat(updatedForm.agreed_price) || 0;
    const paidAmount = parseFloat(updatedForm.paid_amount) || 0;

    updatedForm.pending_payment = Math.max(agreedPrice - paidAmount, 0);

    setFormData(updatedForm);

    if (!updatedForm.id) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(updatedForm));
    }
  };

  const calculateAgreedPrice = (updatedForm) => {
    const servicePrices = updatedForm.service_prices || {};
    const serviceDiscounts = updatedForm.service_discounts || {};
    const selectedServices = Array.isArray(updatedForm.service_type)
      ? updatedForm.service_type
      : [];

    let packagePrice = parseFloat(updatedForm.package_price) || 0;
    let serviceDiscountTotal = 0;

    if (selectedServices.length > 1) {
      packagePrice = selectedServices.reduce(
        (sum, service) => sum + Number(servicePrices[service] || 0),
        0,
      );

      serviceDiscountTotal = selectedServices.reduce((sum, service) => {
        const servicePrice = Number(servicePrices[service] || 0);
        const discount = serviceDiscounts[service] || {};
        const discountValue = Number(discount.value || 0);

        const discountAmount =
          discount.type === "fixed"
            ? discountValue
            : (servicePrice * discountValue) / 100;

        return sum + discountAmount;
      }, 0);

      updatedForm.package_price = packagePrice || "";
    }

    const discountValue = parseFloat(updatedForm.discount_rate) || 0;
    const transportCost = parseFloat(updatedForm.transport_cost) || 0;

    let globalDiscountAmount = 0;

    if (updatedForm.discount_type === "percentage") {
      globalDiscountAmount = (packagePrice * discountValue) / 100;
    } else {
      globalDiscountAmount = discountValue;
    }

    const agreedPrice =
      packagePrice -
      serviceDiscountTotal -
      globalDiscountAmount +
      transportCost;

    updatedForm.agreed_price = Math.max(agreedPrice, 0);

    const paidAmount = parseFloat(updatedForm.paid_amount) || 0;
    updatedForm.pending_payment = Math.max(
      updatedForm.agreed_price - paidAmount,
      0,
    );

    return updatedForm;
  };

  const navigateToPage = (page) => {
    if (page === activePage || isAppBusy) {
      setIsMobileSidebarOpen(false);
      return;
    }

    /*
     * Data is already loaded in memory.
     * Do not call the APIs again every time the user changes pages.
     */
    if (
      (page === "customers" ||
        page === "payments" ||
        page === "masterControl" ||
        page === "budgetPlanner" ||
        page === "weddingAgenda" ||
        page === "vendorContactSheets") &&
      activeTab !== "allRecords"
    ) {
      setActiveTab("allRecords");
    }

    setActivePage(page);
    setIsMobileSidebarOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const openCustomerInDashboard = (item) => {
    if (isAppBusy) return;

    setSelectedCustomerRecord(item);
    setActiveTab("allRecords");
    setSearchTerm("");
    clearSearchAndFilters();
    setCurrentPage(1);

    setActivePage("dashboard");
    setIsMobileSidebarOpen(false);
    setIsWeddingAlertModalOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleStatusChange = async (item, newStatus) => {
    if (isAppBusy) return;

    startAppLoading();

    const updatedRecord = { ...item, status: newStatus };

    try {
      const res = await fetch(`${API_URL}?id=${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedRecord),
      });

      const json = await res.json();

      if (!res.ok || json.success === false) {
        console.error("Status update failed:", json);
        triggerNotification(
          "Status update failed. Please try again.",
          "delete",
        );
        return;
      }

      let moveMessage = `Status updated to "${newStatus}"!`;

      if (newStatus === "Completed" && activeTab === "all") {
        moveMessage = `File for ${item.couple_name} marked Completed & moved to Completed Weddings! ✨`;
      } else if (newStatus !== "Completed" && activeTab === "completed") {
        moveMessage = `File for ${item.couple_name} moved back into Active Wedding Inquiries! 📋`;
      }

      triggerNotification(moveMessage, "success");
      await fetchData();
    } catch (err) {
      console.error("Error updating status", err);

      triggerNotification("Status update failed. Please try again.", "delete");
    } finally {
      stopAppLoading();
    }
  };

  const initiateDelete = (item, type = "soft") => {
    setDeleteModal({
      show: true,
      id: item.id,
      name: item.couple_name,
      type,
      rawItem: item,
    });
  };

  const confirmDeleteAction = async () => {
    const { id, name, type, rawItem } = deleteModal;

    if (type === "soft") {
      const newTrashList = [...deletedRecords, rawItem];
      saveTrashToStorage(newTrashList);
      triggerNotification(
        `Moved ${name}'s files into the Deleted Records tab.`,
        "delete",
      );
    } else if (type === "permanent") {
      try {
        const res = await fetch(`${API_URL}?id=${id}`, { method: "DELETE" });
        if (res.ok) {
          const filteredTrash = deletedRecords.filter((item) => item.id !== id);
          saveTrashToStorage(filteredTrash);
          triggerNotification(
            `Permanently scrubbed database records for ${name}.`,
            "delete",
          );
        }
      } catch (err) {
        console.error("Error performing ultimate wipe deletion:", err);
      }
    } else if (type === "all") {
      try {
        for (const item of deletedRecords) {
          await fetch(`${API_URL}?id=${item.id}`, { method: "DELETE" });
        }
        saveTrashToStorage([]);
        triggerNotification(
          "Completely emptied and purged the entire Recycle Trash tab contents.",
          "delete",
        );
        setActiveTab("all");
      } catch (err) {
        console.error("Error executing wholesale database purge:", err);
      }
    } else if (type === "vendor") {
      try {
        await axios.delete(`/api/vendors?id=${id}`);

        await fetchVendors();

        triggerNotification(`${name} vendor removed successfully.`, "delete");
      } catch (error) {
        console.error(error);

        triggerNotification(
          "Vendor delete failed. Please try again.",
          "delete",
        );
      }
    } else if (type === "vendor") {
      try {
        await axios.delete(`/api/vendors?id=${id}`);

        await fetchVendors();

        triggerNotification(`${name} vendor removed successfully.`, "delete");
      } catch (error) {
        console.error(error);

        triggerNotification(
          "Vendor delete failed. Please try again.",
          "delete",
        );
      }
    } else if (type === "vendorCommission") {
      try {
        await axios.delete(`/api/vendor-commissions?id=${id}`);

        await fetchVendorCommissions();

        triggerNotification(
          `${name} commission record deleted successfully.`,
          "delete",
        );
      } catch (error) {
        console.error(error);
        triggerNotification(
          "Commission delete failed. Please try again.",
          "delete",
        );
      }
    }

    setDeleteModal({ show: false, id: null, name: "", type: "soft" });
  };

  const handleRecoverRecord = (item) => {
    const updatedTrash = deletedRecords.filter((t) => t.id !== item.id);
    saveTrashToStorage(updatedTrash);
    triggerNotification(
      `Successfully restored ${item.couple_name} back to the active tracking dashboard! 🔄✨`,
      "success",
    );
  };

  const formatBookingMessageDate = (dateString) => {
    if (!dateString) return "the scheduled date";

    const date = moment(dateString, "YYYY-MM-DD", true);

    if (!date.isValid()) return dateString;

    const day = date.date();

    const suffix =
      day >= 11 && day <= 13
        ? "th"
        : day % 10 === 1
          ? "st"
          : day % 10 === 2
            ? "nd"
            : day % 10 === 3
              ? "rd"
              : "th";

    return `${day}${suffix} of ${date.format("MMMM YYYY")}`;
  };

  const generateCustomerBookingMessage = (item) => {
    const coupleName = item.couple_name || "Our lovely couple";

    const isTwoDays = item.wedding_type === "Two days";

    // Collect selected services without duplicates.
    const getServices = (value) =>
      Array.isArray(value)
        ? value.filter(Boolean)
        : String(value || "")
            .split(",")
            .map((service) => service.trim())
            .filter(Boolean);

    const services = [
      ...new Set([
        ...getServices(item.service_type),
        ...(isTwoDays ? getServices(item.service_type_2) : []),
      ]),
    ];

    const serviceText =
      services.length > 0 ? services.join(", ") : "wedding planning services";

    // Build the main wedding date and venue details.
    let bookingDetails = "";

    if (isTwoDays) {
      const day1Date = formatBookingMessageDate(item.wedding_date);
      const day2Date = formatBookingMessageDate(item.wedding_date_2);

      const day1Hotel = item.hotel || "the selected venue";
      const day2Hotel = item.hotel_2 || "the selected venue";

      bookingDetails =
        `on *${day1Date}* at *${day1Hotel}* (Day 1) ` +
        `and *${day2Date}* at *${day2Hotel}* (Day 2)`;
    } else {
      const weddingDate = formatBookingMessageDate(item.wedding_date);
      const hotel = item.hotel || "the selected venue";

      bookingDetails = `on *${weddingDate}* at *${hotel}*`;
    }

    // Collect additional function dates, if available.
    let serviceDates = {};

    try {
      serviceDates =
        typeof item.service_dates === "string"
          ? JSON.parse(item.service_dates || "{}")
          : item.service_dates || {};
    } catch {
      serviceDates = {};
    }

    const additionalDates = services
      .filter(
        (service) => requiresSeparateDate(service) && serviceDates[service],
      )
      .map(
        (service) =>
          `*${service}*: *${formatBookingMessageDate(serviceDates[service])}*`,
      );

    const additionalDateText =
      additionalDates.length > 0
        ? `\n\nAdditional Function Dates:\n${additionalDates.join("\n")}`
        : "";

    return `✨ Another Beautiful Love Story, Officially Booked! 💍🤍

We’re so excited to announce that *${coupleName}* have officially secured their *${serviceText}* with us ${bookingDetails}..!🥂✨${additionalDateText}

From the first planning conversation to the final moment of their big day, our goal is to make every detail feel effortless, organized, and truly magical. 💐

Thank you for trusting us to be part of such a precious chapter in your journey. Here’s to creating unforgettable memories together! 🤍

Your dream day. Our careful planning. One unforgettable celebration. ✨♥️`;
  };

  const openCustomerStatusPopup = (item) => {
    let message = "";

    if (item.status === "Completed") {
      message = "This Wedding is completed !!";
    } else if (item.status === "Confirmed") {
      if (item.wedding_type === "Two days") {
        message = `Congratulations ${item.couple_name} !!

Your Booking is Confirmed.

DAY 1
Date : ${item.wedding_date || "-"}
Service : ${item.service_type || "-"}

DAY 2
Date : ${item.wedding_date_2 || "-"}
Service : ${item.service_type_2 || "-"}`;
      } else {
        message = `Congratulations ${item.couple_name} !!

Your Booking is Confirmed for ${
          item.wedding_date || "the selected wedding date"
        }

Service Type : ${item.service_type || "-"}`;
      }
    } else {
      message = "This booking is still pending.";
    }

    setStatusPopup({
      show: true,
      status: item.status,
      message,
    });
  };

  const openEditModal = (item) => {
    let parsedServicePrices = {};
    let parsedServiceDiscounts = {};

    let parsedServiceDates = {};

    try {
      parsedServiceDates =
        typeof item.service_dates === "string"
          ? JSON.parse(item.service_dates || "{}")
          : item.service_dates || {};
    } catch {
      parsedServiceDates = {};
    }

    try {
      parsedServicePrices =
        typeof item.service_prices === "string"
          ? JSON.parse(item.service_prices || "{}")
          : item.service_prices || {};
    } catch {
      parsedServicePrices = {};
    }

    try {
      parsedServiceDiscounts =
        typeof item.service_discounts === "string"
          ? JSON.parse(item.service_discounts || "{}")
          : item.service_discounts || {};
    } catch {
      parsedServiceDiscounts = {};
    }

    setClearPaymentsOnSave(false);
    setStatusManuallyChanged(false);

    setFormData({
      ...item,
      service_type: item.service_type
        ? item.service_type.split(",").map((s) => s.trim())
        : [],
      service_type_2: item.service_type_2
        ? String(item.service_type_2)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],

      wedding_date_2: item.wedding_date_2 || "",
      hotel_2: item.hotel_2 || "",
      guest_count_2: item.guest_count_2 || "",

      function_time: item.function_time || "",
      function_time_2: item.function_time_2 || "",

      service_prices: parsedServicePrices,
      service_discounts: parsedServiceDiscounts,
      service_dates: parsedServiceDates,
      bridesmaid_option:
        item.bridesmaid_option && item.bridesmaid_option !== "-"
          ? item.bridesmaid_option
          : "",
      country: item.country || "Local",
      new_payment: "",
    });

    setIsModalOpen(true);
  };

  const openAddModal = () => {
    setClearPaymentsOnSave(false);
    setStatusManuallyChanged(false);
    const savedDraft = localStorage.getItem(DRAFT_KEY);

    if (savedDraft) {
      const draft = JSON.parse(savedDraft);

      setFormData({
        ...draft,
        service_dates: draft.service_dates || {},
      });
    } else {
      setFormData({
        id: null,
        couple_name: "",
        wedding_date: "",
        hotel: "",
        service_type: [],
        wedding_type: "One day",
        guest_count: "",
        function_time: "",

        wedding_date_2: "",
        hotel_2: "",
        service_type_2: [],
        guest_count_2: "",
        function_time_2: "",
        contact_no: "",
        bridesmaid_option: "",
        package_price: "",
        discount_rate: "",
        agreed_price: "",
        advance_paid: "",
        status: "Inquiry",
        remarks: "",
        country: "Local",
        advance_paid_date: "",
        paid_amount: "",
        paid_date: "",
        new_payment: "",
        discount_type: "percentage",
        transport_cost: "",
        service_prices: {},
        service_discounts: {},
        service_dates: {},
      });
    }

    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    startAppLoading();

    const method = formData.id ? "PUT" : "POST";
    const url = formData.id ? `${API_URL}?id=${formData.id}` : API_URL;

    const existingPartialTotal = paymentTransactions
      .filter((p) => Number(p.inquiry_id) === Number(formData.id))
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const newPaymentAmount = Number(formData.new_payment || 0);
    const advancePaid = Number(formData.advance_paid || 0);
    const agreedPrice = Number(formData.agreed_price || 0);

    const finalPaidAmount =
      formData.id && newPaymentAmount > 0
        ? advancePaid + existingPartialTotal + newPaymentAmount
        : Number(formData.paid_amount || 0);

    const pendingPayment = Math.max(agreedPrice - finalPaidAmount, 0);

    const adjustedData = {
      ...formData,
      paid_amount: finalPaidAmount,
      pending_payment: pendingPayment,
      status:
        !statusManuallyChanged &&
        newPaymentAmount > 0 &&
        pendingPayment <= 0 &&
        agreedPrice > 0 &&
        formData.status === "Confirmed"
          ? "Completed"
          : formData.status,
      service_type: Array.isArray(formData.service_type)
        ? formData.service_type.join(", ")
        : formData.service_type,
      guest_count:
        formData.guest_count === "" ? null : parseInt(formData.guest_count, 10),
      function_time: formData.function_time || null,
      service_type_2:
        formData.wedding_type === "Two days"
          ? Array.isArray(formData.service_type_2)
            ? formData.service_type_2.join(", ")
            : formData.service_type_2
          : null,

      wedding_date_2:
        formData.wedding_type === "Two days"
          ? formData.wedding_date_2 || null
          : null,

      hotel_2:
        formData.wedding_type === "Two days" ? formData.hotel_2 || null : null,

      guest_count_2:
        formData.wedding_type === "Two days" && formData.guest_count_2 !== ""
          ? parseInt(formData.guest_count_2, 10)
          : null,
      function_time_2:
        formData.wedding_type === "Two days"
          ? formData.function_time_2 || null
          : null,
      bridesmaid_option: formData.bridesmaid_option || "-",
      service_prices:
        typeof formData.service_prices === "string"
          ? formData.service_prices
          : JSON.stringify(formData.service_prices || {}),
      service_discounts:
        typeof formData.service_discounts === "string"
          ? formData.service_discounts
          : JSON.stringify(formData.service_discounts || {}),
      service_dates:
        typeof formData.service_dates === "string"
          ? formData.service_dates
          : JSON.stringify(formData.service_dates || {}),
    };

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adjustedData),
      });
      if (res.ok) {
        const json = await res.json();

        /*
         * When Clear Prices was used, remove every stored partial/final
         * payment transaction belonging to this inquiry.
         */
        if (formData.id && clearPaymentsOnSave) {
          const deletePaymentsRes = await fetch(
            `/api/payments?inquiry_id=${formData.id}`,
            {
              method: "DELETE",
            },
          );

          const deletePaymentsJson = await deletePaymentsRes.json();

          if (!deletePaymentsRes.ok || deletePaymentsJson.success === false) {
            console.error("Payment history delete failed:", deletePaymentsJson);

            triggerNotification(
              "Price fields were updated, but payment history could not be cleared.",
              "delete",
            );

            return;
          }

          // Remove them immediately from frontend state too
          setPaymentTransactions((currentTransactions) =>
            currentTransactions.filter(
              (payment) => Number(payment.inquiry_id) !== Number(formData.id),
            ),
          );
        }

        if (
          formData.id &&
          !clearPaymentsOnSave &&
          Number(formData.new_payment || 0) > 0
        ) {
          const paymentRes = await fetch("/api/payments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              inquiry_id: formData.id,
              amount: Number(formData.new_payment || 0),
              payment_date:
                formData.paid_date || new Date().toISOString().slice(0, 10),
              payment_type: "Partial",
            }),
          });

          const paymentJson = await paymentRes.json();

          if (!paymentRes.ok || paymentJson.success === false) {
            console.error("Payment save failed:", paymentJson);
            triggerNotification("Payment history save failed.", "delete");
            return;
          }
        }

        if (!formData.id) {
          localStorage.removeItem(DRAFT_KEY);
        }

        /*
         * Store hotel names for future autocomplete suggestions.
         * This runs only after the inquiry itself saved successfully.
         */
        await saveHotelSuggestion(formData.hotel);

        if (
          formData.wedding_type === "Two days" &&
          String(formData.hotel_2 || "").trim()
        ) {
          await saveHotelSuggestion(formData.hotel_2);
        }

        /*
         * Refresh autocomplete list so a newly entered hotel
         * becomes available immediately.
         */
        await fetchHotels();

        setClearPaymentsOnSave(false);
        setIsModalOpen(false);

        await fetchData();
        await fetchPaymentTransactions();
        triggerNotification(
          formData.id
            ? `Changes applied to ${formData.couple_name}'s booking file.`
            : `Hooray! New wedding inquiry for ${formData.couple_name} has been recorded! 🥂✨`,
          "success",
        );
      }
    } catch (err) {
      console.error("Error saving data", err);

      triggerNotification(
        "The wedding record could not be saved. Please try again.",
        "delete",
      );
    } finally {
      stopAppLoading();
    }
  };

  const clearPriceFields = () => {
    const updatedForm = {
      ...formData,
      package_price: "",
      discount_rate: "",
      agreed_price: "",
      advance_paid: "",
      advance_paid_date: "",
      paid_amount: "",
      paid_date: "",
      new_payment: "",
      pending_payment: "",
      transport_cost: "",
    };

    setFormData(updatedForm);

    /*
     * Existing records may have partial payments stored separately.
     * Mark them for deletion when Save Record is clicked.
     */
    if (updatedForm.id) {
      setClearPaymentsOnSave(true);
    } else {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(updatedForm));
    }

    triggerNotification(
      updatedForm.id
        ? "Price details cleared. Click Save Record to remove the stored payment history."
        : "Price details cleared.",
      "success",
    );
  };

  const money = (value) => {
    const num = Number(value || 0);
    return num > 0 ? `Rs.${num.toLocaleString("en-LK")}` : "";
  };

  const invoiceMoney = (value) => {
    const num = Number(value || 0);

    return `Rs.${num.toLocaleString("en-LK")}`;
  };

  const getInvoiceTransactions = (item) => {
    return paymentTransactions
      .filter((payment) => Number(payment.inquiry_id) === Number(item.id))
      .sort((a, b) => {
        const dateA = a.payment_date || "";
        const dateB = b.payment_date || "";

        if (dateA === dateB) {
          return Number(a.id || 0) - Number(b.id || 0);
        }

        return dateA.localeCompare(dateB);
      });
  };

  const getInvoiceTotalPaid = (item) => {
    /*
     * paid_amount is the canonical total saved by the backend:
     * advance + all additional payments.
     */
    return Number(item.paid_amount || item.advance_paid || 0);
  };

  const getInvoicePendingAmount = (item) => {
    const agreedPrice = Number(item.agreed_price || 0);
    const totalPaid = getInvoiceTotalPaid(item);

    return Math.max(agreedPrice - totalPaid, 0);
  };

  const isInvoiceFullyPaid = (item) => {
    const agreedPrice = Number(item.agreed_price || 0);
    const pendingAmount = getInvoicePendingAmount(item);

    return agreedPrice > 0 && pendingAmount <= 0;
  };

  const getInvoiceIssueDate = (item) => {
    /*
     * Final invoice uses the latest payment date.
     * Advance invoice uses the advance payment date.
     */
    if (isInvoiceFullyPaid(item) && item.paid_date) {
      return item.paid_date;
    }

    return item.advance_paid_date || item.created_at || "";
  };

  const getServiceDiscountRows = (item) => {
    let serviceDiscounts = {};
    let servicePrices = {};

    try {
      serviceDiscounts =
        typeof item.service_discounts === "string"
          ? JSON.parse(item.service_discounts || "{}")
          : item.service_discounts || {};

      servicePrices =
        typeof item.service_prices === "string"
          ? JSON.parse(item.service_prices || "{}")
          : item.service_prices || {};
    } catch {
      serviceDiscounts = {};
      servicePrices = {};
    }

    return Object.entries(serviceDiscounts)
      .filter(([service, discount]) => Number(discount.value || 0) > 0)
      .map(([service, discount]) => {
        const price = Number(servicePrices[service] || 0);

        const amount =
          discount.type === "fixed"
            ? Number(discount.value || 0)
            : (price * Number(discount.value || 0)) / 100;

        return {
          description:
            discount.type === "percentage"
              ? `Promotional Discount - ${discount.value}% (${service})`
              : `Promotional Discount - LKR ${Number(discount.value || 0).toLocaleString("en-LK")} (${service})`,
          rate: amount,
          total: amount,
        };
      });
  };

  const getServiceDiscountLabels = (item) => {
    let serviceDiscounts = {};

    try {
      serviceDiscounts =
        typeof item.service_discounts === "string"
          ? JSON.parse(item.service_discounts || "{}")
          : item.service_discounts || {};
    } catch {
      serviceDiscounts = {};
    }

    return Object.entries(serviceDiscounts)
      .filter(([service, discount]) => Number(discount.value || 0) > 0)
      .map(([service, discount]) => {
        const discountText =
          discount.type === "fixed"
            ? `Rs. ${Number(discount.value || 0).toLocaleString("en-LK")}`
            : `${discount.value}%`;

        return `Discount: ${discountText} (${service})`;
      });
  };

  const getDiscountAmount = (item) => {
    const packagePrice = Number(item.package_price || 0);
    const discount = Number(item.discount_rate || 0);

    if (item.discount_type === "percentage") {
      return (packagePrice * discount) / 100;
    }

    return discount;
  };

  const canGenerateInvoice = (item) => {
    const allowedStatuses = ["Confirmed", "Completed"];

    const agreedPrice = Number(item.agreed_price || 0);
    const totalPaid = getInvoiceTotalPaid(item);

    return (
      allowedStatuses.includes(item.status) && agreedPrice > 0 && totalPaid > 0
    );
  };

  const getInvoiceNumber = (item) => {
    if (!item?.id) {
      return "0000";
    }

    const BASE_INVOICE_NUMBER = 10;

    return String(BASE_INVOICE_NUMBER + Number(item.id)).padStart(4, "0");
  };

  const getInvoiceRows = (item) => {
    const services = item.service_type
      ? String(item.service_type)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const servicePrices =
      typeof item.service_prices === "string"
        ? JSON.parse(item.service_prices || "{}")
        : item.service_prices || {};

    const rows = services.length
      ? services.map((service, index) => {
          const customPrice = Number(servicePrices[service] || 0);

          return {
            description: service,
            rate:
              services.length > 1
                ? customPrice || ""
                : Number(item.package_price || 0),
            total:
              services.length > 1
                ? customPrice || ""
                : Number(item.package_price || 0),
          };
        })
      : [
          {
            description: "Wedding Planning Service",
            rate: Number(item.package_price || 0),
            total: Number(item.package_price || 0),
          },
        ];

    if (Number(item.transport_cost || 0) > 0) {
      rows.push({
        description: "Transportation Cost",
        rate: Number(item.transport_cost || 0),
        total: Number(item.transport_cost || 0),
      });
    }

    const serviceDiscountRows = getServiceDiscountRows(item);

    if (serviceDiscountRows.length > 0) {
      rows.push(...serviceDiscountRows);
    }

    if (Number(item.discount_rate || 0) > 0) {
      const discountAmount = getDiscountAmount(item);

      rows.push({
        description:
          item.discount_type === "percentage"
            ? `Promotional Discount - ${item.discount_rate}%`
            : `Promotional Discount - LKR ${Number(item.discount_rate || 0).toLocaleString("en-LK")}`,
        rate: discountAmount,
        total: discountAmount,
      });
    }

    if (Number(item.advance_paid || 0) > 0) {
      rows.push({
        description: `Advance Payment - Paid${
          item.advance_paid_date
            ? ` (${moment(item.advance_paid_date).format("MMM D, YYYY")})`
            : ""
        }`,
        rate: Number(item.advance_paid || 0),
        total: Number(item.advance_paid || 0),
        type: "payment",
      });
    }

    const additionalPayments = getInvoiceTransactions(item).slice(-3);

    additionalPayments.forEach((payment, index) => {
      const paymentDate = payment.payment_date
        ? moment(payment.payment_date).format("MMM D, YYYY")
        : "";

      const isLastPayment = index === additionalPayments.length - 1;

      rows.push({
        description: `${
          isLastPayment && isInvoiceFullyPaid(item)
            ? "Final Payment"
            : `Partial Payment ${index + 1}`
        } - Paid${paymentDate ? ` (${paymentDate})` : ""}`,
        rate: Number(payment.amount || 0),
        total: Number(payment.amount || 0),
        type: "payment",
      });
    });

    return rows;
  };

  const normalizeWhatsAppNumber = (phoneNumber) => {
    let digits = String(phoneNumber || "").replace(/\D/g, "");

    // Sri Lankan local number: 0771234567 -> 94771234567
    if (digits.startsWith("0")) {
      digits = `94${digits.slice(1)}`;
    }

    // Number without country code: 771234567 -> 94771234567
    if (!digits.startsWith("94")) {
      digits = `94${digits}`;
    }

    return digits;
  };

  const canSendPaymentReminder = (item) => {
    return (
      item.status === "Confirmed" &&
      Number(item.pending_payment || 0) > 0 &&
      Boolean(String(item.contact_no || "").trim())
    );
  };

  const buildPaymentReminderMessage = (item) => {
    const pendingAmount = Number(item.pending_payment || 0).toLocaleString(
      "en-LK",
    );

    const weddingDate = item.wedding_date
      ? moment(item.wedding_date).format("MMMM D, YYYY")
      : "Not added";

    return `Dear ${item.couple_name || "Customer"},

This is a friendly payment reminder from Chathu Wedding Planners.

Pending Balance: LKR ${pendingAmount}
Wedding Date: ${weddingDate}

Please complete the remaining payment at least one day before the wedding.

Please ignore this message if the payment has already been completed.

Thank you,
Chathu Wedding Planners
076 2606777`;
  };

  const openWhatsAppReminderModal = (item) => {
    if (!String(item.contact_no || "").trim()) {
      triggerNotification(
        "A contact number has not been added for this customer.",
        "delete",
      );
      return;
    }

    if (Number(item.pending_payment || 0) <= 0) {
      triggerNotification(
        "This customer does not have a pending balance.",
        "delete",
      );
      return;
    }

    setWhatsAppReminderModal({
      show: true,
      customer: item,
      message: buildPaymentReminderMessage(item),
    });
  };

  const closeWhatsAppReminderModal = () => {
    setWhatsAppReminderModal({
      show: false,
      customer: null,
      message: "",
    });
  };

  const sendWhatsAppPaymentReminder = () => {
    const customer = whatsAppReminderModal.customer;

    if (!customer) return;

    const phoneNumber = normalizeWhatsAppNumber(customer.contact_no);

    if (!phoneNumber) {
      triggerNotification("The customer's phone number is invalid.", "delete");
      return;
    }

    const whatsappUrl =
      `https://wa.me/${phoneNumber}` +
      `?text=${encodeURIComponent(whatsAppReminderModal.message)}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    closeWhatsAppReminderModal();
  };

  const copyWhatsAppReminderMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsAppReminderModal.message);

      triggerNotification("Payment reminder copied successfully.", "success");
    } catch (error) {
      console.error("Clipboard error:", error);

      triggerNotification(
        "The reminder message could not be copied.",
        "delete",
      );
    }
  };

  const openInvoiceModal = (item) => {
    setSelectedInvoiceItem(item);
    setIsInvoiceModalOpen(true);
  };

  const downloadInvoicePdf = async () => {
    if (!invoiceRef.current || !selectedInvoiceItem) return;

    const canvas = await html2canvas(invoiceRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");

    pdf.addImage(imgData, "PNG", 0, 0, 210, 297);

    const invoiceNo = getInvoiceNumber(selectedInvoiceItem);
    pdf.save(`invoice-${invoiceNo}-${selectedInvoiceItem.couple_name}.pdf`);
  };

  const getCountryDisplay = (code) => {
    const match = COUNTRIES.find((c) => c.code == code);
    return match
      ? { flag: match.flag, name: match.name }
      : { flag: "🇱🇰", name: "Local Sri Lanka" };
  };

  const activeRecordsDisplay = activeTab === "trash" ? deletedRecords : data;

  const dashboardRecordsDisplay = selectedCustomerRecord
    ? activeRecordsDisplay.filter(
        (item) => Number(item.id) === Number(selectedCustomerRecord.id),
      )
    : activeRecordsDisplay;

  const filteredRecordsDisplay = dashboardRecordsDisplay.filter((item) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      !search ||
      item.couple_name?.toLowerCase().includes(search) ||
      item.wedding_date?.toLowerCase().includes(search) ||
      item.contact_no?.toLowerCase().includes(search);

    const itemWeddingDate = item.wedding_date || "";

    const matchesWeddingDate =
      !filters.weddingDate || itemWeddingDate === filters.weddingDate;

    const matchesWeddingDateRange =
      (!filters.weddingDateFrom ||
        itemWeddingDate >= filters.weddingDateFrom) &&
      (!filters.weddingDateTo || itemWeddingDate <= filters.weddingDateTo);

    const matchesWeddingMonth =
      !filters.weddingMonth ||
      itemWeddingDate.slice(0, 7) === filters.weddingMonth;

    const matchesServiceType =
      !filters.serviceType?.length ||
      filters.serviceType.some((service) =>
        item.service_type?.includes(service),
      );

    const matchesWeddingType =
      !filters.weddingType || item.wedding_type === filters.weddingType;

    const matchesStatus = !filters.status || item.status === filters.status;

    return (
      matchesSearch &&
      matchesWeddingDate &&
      matchesWeddingDateRange &&
      matchesWeddingMonth &&
      matchesServiceType &&
      matchesWeddingType &&
      matchesStatus
    );
  });

  const totalPages = Math.ceil(filteredRecordsDisplay.length / recordsPerPage);

  const paginatedRecordsDisplay = filteredRecordsDisplay.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters, activeTab, activePage, selectedCustomerRecord]);

  // Calculate wedding countdown using Sri Lanka calendar dates.
  const getWeddingDaysLeft = (date) => {
    if (!date) return NaN;

    const todaySL = moment.utc().utcOffset(330).format("YYYY-MM-DD");

    const today = moment.utc(todaySL, "YYYY-MM-DD", true);

    const weddingDate = moment.utc(
      String(date).slice(0, 10),
      "YYYY-MM-DD",
      true,
    );

    if (!weddingDate.isValid()) return NaN;

    return weddingDate.diff(today, "days");
  };

  // Upcoming confirmed weddings within 14 days.
  const upcomingWeddings = calendarRecords
    .filter((item) => {
      if (item.status !== "Confirmed" || !item.wedding_date) {
        return false;
      }

      const daysLeft = getWeddingDaysLeft(item.wedding_date);

      return daysLeft >= 0 && daysLeft <= 14;
    })
    .sort(
      (a, b) =>
        getWeddingDaysLeft(a.wedding_date) - getWeddingDaysLeft(b.wedding_date),
    );

  // Upcoming confirmed weddings within 7 days.
  const urgentUpcomingWeddings = upcomingWeddings.filter((item) => {
    return getWeddingDaysLeft(item.wedding_date) <= 7;
  });

  const calendarEvents = calendarRecords.flatMap((item) => {
    const events = [];

    // DAY 1 / ONE-DAY WEDDING
    if (item.wedding_date) {
      const day1Date = moment(item.wedding_date, "YYYY-MM-DD").toDate();

      events.push({
        id: `${item.id}-day-1`,
        title:
          item.wedding_type === "Two days"
            ? `${item.couple_name || "Unnamed Inquiry"} - Day 1`
            : item.couple_name || "Unnamed Inquiry",
        start: day1Date,
        end: day1Date,
        allDay: true,
        resource: {
          ...item,
          calendar_day: 1,
          calendar_date: item.wedding_date,
          calendar_hotel: item.hotel,
          calendar_service_type: item.service_type,
          calendar_function_time: item.function_time,
          calendar_guest_count: item.guest_count,
        },
      });
    }

    // DAY 2
    if (item.wedding_type === "Two days" && item.wedding_date_2) {
      const day2Date = moment(item.wedding_date_2, "YYYY-MM-DD").toDate();

      events.push({
        id: `${item.id}-day-2`,
        title: `${item.couple_name || "Unnamed Inquiry"} - Day 2`,
        start: day2Date,
        end: day2Date,
        allDay: true,
        resource: {
          ...item,
          calendar_day: 2,
          calendar_date: item.wedding_date_2,
          calendar_hotel: item.hotel_2,
          calendar_service_type: item.service_type_2,
          calendar_function_time: item.function_time_2,
          calendar_guest_count: item.guest_count_2,
        },
      });
    }

    return events;
  });

  const clearSearchAndFilters = () => {
    setSearchTerm("");

    setFilters({
      weddingDate: "",
      weddingDateFrom: "",
      weddingDateTo: "",
      weddingMonth: "",
      serviceType: [],
      weddingType: "",
      status: "",
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoginLoading(true);
    setLoginError("");

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.detail === "string" ? result.detail : "Login failed",
        );
      }

      setLoginData({ username: "", password: "" });
      setIsLoggedIn(true);
    } catch (error) {
      setLoginError(error.message || "Unable to log in");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth", {
        method: "DELETE",
        credentials: "same-origin",
      });
    } catch (error) {
      console.error("Logout request failed:", error);
    }

    setLoginData({ username: "", password: "" });
    setLoginError("");
    setIsLoggedIn(false);

    setData([]);
    setCalendarRecords([]);
    setPaymentTransactions([]);
  };

  const openVendorModal = (vendor = null) => {
    if (vendor) {
      setVendorForm({
        id: vendor.id,
        name: vendor.name || "",
        service: vendor.service || "",
        contact_number: vendor.contact_number || "",
        location: vendor.location || "",
        remarks: vendor.remarks || "",
      });
    } else {
      setVendorForm({
        id: null,
        name: "",
        service: "",
        contact_number: "",
        location: "",
        remarks: "",
      });
    }

    setIsVendorModalOpen(true);
  };

  const handleVendorChange = (e) => {
    const { name, value } = e.target;

    setVendorForm({
      ...vendorForm,
      [name]: value,
    });
  };

  const handleVendorSubmit = async (e) => {
    e.preventDefault();

    if (!vendorForm.name.trim()) {
      triggerNotification("Vendor name is required.", "delete");
      return;
    }

    startAppLoading();

    const isUpdate = Boolean(vendorForm.id);

    try {
      if (isUpdate) {
        await axios.put(`/api/vendors?id=${vendorForm.id}`, vendorForm);
      } else {
        await axios.post("/api/vendors", vendorForm);
      }

      await fetchVendors();

      triggerNotification(
        isUpdate
          ? `Changes applied to ${vendorForm.name}'s vendor file.`
          : `New vendor ${vendorForm.name} has been added successfully! ✨`,
        "success",
      );

      setIsVendorModalOpen(false);

      setVendorForm({
        id: null,
        name: "",
        service: "",
        contact_number: "",
        location: "",
        remarks: "",
      });
    } catch (error) {
      console.error("Vendor save error:", error);

      triggerNotification("Vendor save failed. Please try again.", "delete");
    } finally {
      stopAppLoading();
    }
  };

  const handleCommissionChange = (e) => {
    const { name, value } = e.target;

    const updatedForm = {
      ...commissionForm,
      [name]: value,
    };

    const packagePrice = Number(updatedForm.vendor_package_price || 0);
    const commissionValue = Number(updatedForm.commission_value || 0);

    updatedForm.commission_amount =
      updatedForm.commission_type === "fixed"
        ? commissionValue
        : (packagePrice * commissionValue) / 100;

    setCommissionForm(updatedForm);
  };

  const handleCommissionSubmit = async (e) => {
    e.preventDefault();

    if (!commissionForm.vendor_name) {
      triggerNotification("Please select a vendor.", "delete");
      return;
    }

    startAppLoading();

    const isUpdate = Boolean(commissionForm.id);

    try {
      if (isUpdate) {
        await axios.put(
          `/api/vendor-commissions?id=${commissionForm.id}`,
          commissionForm,
        );
      } else {
        await axios.post("/api/vendor-commissions", commissionForm);
      }

      await fetchVendorCommissions();

      setIsCommissionModalOpen(false);
      setVendorNameSearch("");
      setIsVendorNameDropdownOpen(false);

      setCommissionForm({
        id: null,
        vendor_id: "",
        vendor_name: "",
        customer_name: "",
        service: "",
        vendor_package_price: "",
        commission_type: "percentage",
        commission_value: "",
        commission_amount: "",
        remarks: "",
      });

      triggerNotification(
        isUpdate
          ? "Vendor commission updated successfully!"
          : "Vendor commission added successfully!",
        "success",
      );
    } catch (error) {
      console.error(error);
      triggerNotification("Commission save failed.", "delete");
    } finally {
      stopAppLoading();
    }
  };

  const openCommissionModal = (commission = null) => {
    if (commission) {
      setCommissionForm({
        id: commission.id,
        vendor_id: commission.vendor_id || "",
        vendor_name: commission.vendor_name || "",
        customer_name: commission.customer_name || "",
        service: commission.service || "",
        vendor_package_price: commission.vendor_package_price || "",
        commission_type: commission.commission_type || "percentage",
        commission_value: commission.commission_value || "",
        commission_amount: commission.commission_amount || "",
        remarks: commission.remarks || "",
      });

      setVendorNameSearch(commission.vendor_name || "");
      setCustomerNameSearch(commission.customer_name || "");
    } else {
      setCommissionForm({
        id: null,
        vendor_id: "",
        vendor_name: "",
        customer_name: "",
        service: "",
        vendor_package_price: "",
        commission_type: "percentage",
        commission_value: "",
        commission_amount: "",
        remarks: "",
      });

      setVendorNameSearch("");
      setCustomerNameSearch("");
    }

    setIsVendorNameDropdownOpen(false);
    setIsCustomerNameDropdownOpen(false);
    setIsCommissionModalOpen(true);
  };

  const deleteVendorCommission = (commission) => {
    setDeleteModal({
      show: true,
      id: commission.id,
      name: commission.vendor_name,
      type: "vendorCommission",
    });
  };

  const deleteVendor = (vendor) => {
    setDeleteModal({
      show: true,
      id: vendor.id,
      name: vendor.name,
      type: "vendor",
    });
  };

  const fetchVendors = async () => {
    setVendorLoading(true);

    try {
      const response = await axios.get("/api/vendors");
      setVendors(response.data);
    } catch (error) {
      console.error("Error fetching vendors:", error);
      triggerNotification("Failed to load vendors.", "delete");
    } finally {
      setVendorLoading(false);
    }
  };

  const fetchVendorCommissions = async () => {
    try {
      const response = await axios.get("/api/vendor-commissions");

      if (Array.isArray(response.data)) {
        setVendorCommissions(response.data);
      }
    } catch (error) {
      console.error("Error fetching vendor commissions:", error);
    }
  };

  const filteredCustomers = data.filter((item) =>
    item.couple_name
      ?.toLowerCase()
      .includes(customerSearch.toLowerCase().trim()),
  );

  const masterControlWeddings = data
    .filter(
      (item) => item.status === "Confirmed" || item.status === "Completed",
    )
    .sort((a, b) =>
      String(a.wedding_date || "").localeCompare(String(b.wedding_date || "")),
    );

  const filteredMasterWeddings = masterControlWeddings.filter((wedding) =>
    `${wedding.couple_name || ""} ${wedding.wedding_date || ""}`
      .toLowerCase()
      .includes(masterWeddingSearch.toLowerCase().trim()),
  );

  const filteredBudgetWeddings = masterControlWeddings.filter((wedding) =>
    `${wedding.couple_name || ""} ${wedding.wedding_date || ""}`
      .toLowerCase()
      .includes(budgetWeddingSearch.toLowerCase().trim()),
  );

  const selectedMasterWedding = masterControlWeddings.find(
    (item) => Number(item.id) === Number(masterChecklistWeddingId),
  );

  const selectedBudgetWedding = masterControlWeddings.find(
    (item) => Number(item.id) === Number(budgetWeddingId),
  );

  // Vendor Contact Sheets - available weddings
  const vendorContactWeddings = calendarRecords
    .filter(
      (item) => item.status === "Confirmed" || item.status === "Completed",
    )
    .sort((a, b) =>
      String(a.wedding_date || "").localeCompare(String(b.wedding_date || "")),
    );

  // Search weddings by couple name, date or hotel
  const filteredVendorContactWeddings = vendorContactWeddings.filter(
    (wedding) =>
      `${wedding.couple_name || ""} ${
        wedding.wedding_date || ""
      } ${wedding.hotel || ""} ${
        wedding.wedding_date_2 || ""
      } ${wedding.hotel_2 || ""}`
        .toLowerCase()
        .includes(vendorContactWeddingSearch.toLowerCase().trim()),
  );

  // Currently selected wedding
  const selectedVendorContactWedding = vendorContactWeddings.find(
    (item) => String(item.id) === String(vendorContactWeddingId),
  );

  const budgetTotal = budgetItems.reduce(
    (sum, item) => sum + (Number(item.estimated_amount) || 0),
    0,
  );

  const budgetActualTotal = budgetItems.reduce(
    (sum, item) => sum + (Number(item.actual_amount) || 0),
    0,
  );

  const budgetPaidTotal = budgetItems.reduce(
    (sum, item) => sum + (Number(item.paid_amount) || 0),
    0,
  );

  const budgetPendingTotal = budgetItems.reduce(
    (sum, item) =>
      sum +
      Math.max(
        0,
        (Number(item.actual_amount) || 0) - (Number(item.paid_amount) || 0),
      ),
    0,
  );

  const filteredMasterChecklistItems = masterChecklistItems.filter((item) => {
    const matchesStatus =
      masterChecklistStatusFilter.length === 0 ||
      masterChecklistStatusFilter.includes(item.status || "Not Started");

    const matchesDeadline =
      !masterChecklistDeadlineFilter ||
      String(item.deadline || "").slice(0, 10) ===
        masterChecklistDeadlineFilter;

    return matchesStatus && matchesDeadline;
  });

  const completedChecklistCount = masterChecklistItems.filter(
    (item) => item.status === "Confirmed",
  ).length;

  const inProgressChecklistCount = masterChecklistItems.filter(
    (item) => item.status === "In Progress",
  ).length;

  const actionRequiredChecklistCount = masterChecklistItems.filter(
    (item) => item.status === "Action Required",
  ).length;

  const notStartedChecklistCount = masterChecklistItems.filter(
    (item) => !item.status || item.status === "Not Started",
  ).length;

  const checklistProgress =
    masterChecklistItems.length > 0
      ? Math.round(
          (completedChecklistCount / masterChecklistItems.length) * 100,
        )
      : 0;

  const filteredVendors = vendors.filter((vendor) => {
    const search = vendorSearch.toLowerCase().trim();

    return (
      !search ||
      vendor.name?.toLowerCase().includes(search) ||
      vendor.service?.toLowerCase().includes(search) ||
      vendor.contact_number?.toLowerCase().includes(search)
    );
  });

  const paymentRecords = data.filter(
    (item) => Number(item.agreed_price || 0) > 0,
  );

  const totalReceived = paymentRecords.reduce(
    (sum, item) => sum + Number(item.paid_amount || 0),
    0,
  );

  const totalPending = paymentRecords.reduce(
    (sum, item) => sum + Number(item.pending_payment || 0),
    0,
  );

  const totalBusiness = totalReceived + totalPending;

  const fullyPaidRecords = paymentRecords.filter(
    (item) => Number(item.pending_payment || 0) <= 0,
  );

  const partiallyPaidRecords = paymentRecords.filter((item) => {
    const totalPaid = Number(item.paid_amount || 0);

    return totalPaid > 0 && Number(item.pending_payment || 0) > 0;
  });

  const pendingPaymentRecords = paymentRecords.filter((item) => {
    return Number(item.pending_payment || 0) > 0;
  });

  const filteredPayments = paymentRecords.filter((item) => {
    const search = paymentSearch.toLowerCase().trim();

    const totalPaid = Number(item.paid_amount || 0);

    const paymentStatus =
      Number(item.paid_amount || 0) >= Number(item.agreed_price || 0)
        ? "Fully Paid"
        : Number(item.paid_amount || 0) > 0
          ? "Partially Paid"
          : "Pending";

    const matchesSearch =
      !search ||
      item.couple_name?.toLowerCase().includes(search) ||
      item.contact_no?.toLowerCase().includes(search) ||
      item.wedding_date?.toLowerCase().includes(search);

    const matchesStatus =
      !paymentStatusFilter || paymentStatus === paymentStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const getHotelSuggestions = (searchValue) => {
    const search = String(searchValue || "")
      .trim()
      .toLowerCase();

    if (!search) {
      return hotels.slice(0, 8);
    }

    return hotels
      .filter((hotel) =>
        String(hotel.name || "")
          .toLowerCase()
          .includes(search),
      )
      .slice(0, 8);
  };

  const selectHotelSuggestion = (fieldName, hotelName) => {
    const updatedForm = {
      ...formData,
      [fieldName]: hotelName,
    };

    setFormData(updatedForm);

    if (!updatedForm.id) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(updatedForm));
    }

    if (fieldName === "hotel") {
      setIsHotelDropdownOpen(false);
    }

    if (fieldName === "hotel_2") {
      setIsHotel2DropdownOpen(false);
    }
  };

  if (!mounted || authChecking) {
    return <div className="min-h-screen bg-gray-50" />;
  }

  if (!isLoggedIn) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-5 relative overflow-hidden"
        style={{
          backgroundImage: "url('/background_img_1.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* GLOBAL APP LOADING OVERLAY */}
        {isAppBusy && (
          <div
            className={`fixed inset-0 z-[999999] flex items-center justify-center transition-opacity duration-200 ${
              showAppLoader
                ? "bg-white/65 backdrop-blur-[3px] opacity-100"
                : "bg-transparent opacity-0"
            }`}
            aria-busy="true"
            aria-live="polite"
          >
            {showAppLoader && (
              <div className="flex flex-col items-center justify-center rounded-3xl bg-white/95 border border-fuchsia-100 shadow-2xl px-8 py-7 animate-scale-in">
                <div className="app-loading-spinner" />

                <p className="mt-4 text-sm font-black text-fuchsia-800">
                  Please wait...
                </p>

                <p className="mt-1 text-xs font-semibold text-gray-400">
                  Processing your request
                </p>
              </div>
            )}
          </div>
        )}
        <div className="absolute inset-0 bg-white/55 backdrop-blur-[3px]" />

        <div className="relative z-10 w-full max-w-sm">
          <div className="bg-white/70 backdrop-blur-2xl rounded-[2rem] shadow-2xl border border-white/50 p-6 overflow-hidden">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-fuchsia-200/50 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-rose-200/50 rounded-full blur-3xl" />

            <div className="relative text-center mb-6">
              <div className="w-24 h-24 mx-auto rounded-full bg-white/80 shadow-xl border border-white/60 flex items-center justify-center mb-4">
                <img
                  src="/official Logo.png"
                  alt="Chathu Wedding Planners"
                  className="w-20 h-20 object-contain"
                />
              </div>

              <h1 className="text-2xl font-black text-fuchsia-950">
                Welcome Back
              </h1>

              <p className="text-xs text-gray-500 mt-1 font-semibold">
                Chathu Wedding Planners Admin Panel
              </p>
            </div>

            <form onSubmit={handleLogin} className="relative space-y-4">
              <input
                type="text"
                placeholder="Username"
                value={loginData.username}
                disabled={loginLoading}
                onChange={(e) =>
                  setLoginData({ ...loginData, username: e.target.value })
                }
                className="w-full p-3.5 text-black rounded-2xl bg-white/80 border border-fuchsia-200 outline-none focus:ring-2 focus:ring-fuchsia-300 text-sm font-semibold disabled:opacity-60"
              />

              <div className="relative">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  placeholder="Password"
                  value={loginData.password}
                  disabled={loginLoading}
                  onChange={(e) =>
                    setLoginData({ ...loginData, password: e.target.value })
                  }
                  className="w-full p-3.5 pr-12 text-black rounded-2xl bg-white/80 border border-fuchsia-200 outline-none focus:ring-2 focus:ring-fuchsia-300 text-sm font-semibold disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  disabled={loginLoading}
                  aria-label={
                    showLoginPassword ? "Hide password" : "Show password"
                  }
                  aria-pressed={showLoginPassword}
                  title={showLoginPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-fuchsia-700 transition-colors disabled:opacity-50"
                >
                  {showLoginPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-5 0-9.27-3.11-11-8a11.8 11.8 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A10.9 10.9 0 0 1 12 4c5 0 9.27 3.11 11 8a11.7 11.7 0 0 1-2.12 3.19" />
                      <path d="M1 1l22 22" />
                      <path d="M10.59 10.59a2 2 0 0 0 2.82 2.82" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2.06 12.35a1 1 0 0 1 0-.7C3.65 7.67 7.36 5 12 5s8.35 2.67 9.94 6.65a1 1 0 0 1 0 .7C20.35 16.33 16.64 19 12 19s-8.35-2.67-9.94-6.65Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              {loginError && (
                <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-2xl p-3">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full p-3.5 rounded-2xl bg-fuchsia-300 hover:bg-fuchsia-400 text-black font-black transition flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loginLoading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                    Logging in...
                  </>
                ) : (
                  "Login"
                )}
              </button>
            </form>

            {/* WEBSITE DEVELOPER CREDIT */}
            <div className="mt-6 pt-5 border-t border-fuchsia-100 text-center">
              <p className="text-[11px] text-gray-500 font-medium">
                Designed & Developed by{" "}
                <a
                  href="https://vizualztech.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-black text-fuchsia-700 hover:text-fuchsia-900 transition-colors"
                >
                  VizualZ TECH
                </a>
              </p>

              <p className="mt-2 text-[9px] md:text-[10px] font-bold tracking-[0.14em] text-gray-400 uppercase">
                IDEAS MADE VISUAL. TECHNOLOGY MADE POWERFUL.
              </p>

              <a
                href="https://vizualztech.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-[11px] font-bold text-fuchsia-600 hover:text-fuchsia-800 hover:underline transition-colors"
              >
                vizualztech.com
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex text-gray-800 font-sans relative"
      style={{
        backgroundImage: "url('/background_img_1.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] pointer-events-none"></div>
      <div className="relative z-10 flex flex-col w-full">
        <header
          className="w-full text-emerald-950 shadow-xl backdrop-blur-xl px-3 py-2.5 md:p-4 sticky top-0 z-[999] border-b border-white/30"
          style={{
            backgroundImage: "url('/header-nav-img.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          {/* COMPACT MOBILE HEADER - DESKTOP UNAFFECTED */}
          <div className="md:hidden space-y-2">
            {/* Row 1: Menu, logo, brand, logout */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setIsMobileSidebarOpen(true)}
                className="w-9 h-9 shrink-0 rounded-xl bg-white/70 border border-white/60 shadow-sm flex items-center justify-center text-fuchsia-950 text-xl font-bold"
              >
                ☰
              </button>

              <img
                src="/official Logo.png"
                alt="Chathu Wedding Planners"
                className="w-10 h-10 shrink-0 object-contain rounded-full"
              />

              <div className="min-w-0 flex-1">
                <h1 className="text-[14px] leading-tight font-extrabold text-fuchsia-950">
                  Chathu Wedding Planners
                </h1>
                <p className="text-[9px] font-medium text-fuchsia-800/80">
                  Wedding Management System
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="shrink-0 rounded-xl px-3 py-2 bg-white/70 border border-white/60 text-fuchsia-950 text-[11px] font-bold shadow-sm"
              >
                Logout
              </button>
            </div>

            {/* Row 2: Current page and Sri Lanka time */}
            <div className="flex items-center justify-between gap-3 border-t border-fuchsia-900/10 pt-2">
              <p className="min-w-0 flex-1 text-[10px] font-bold uppercase tracking-wide text-fuchsia-950 leading-snug">
                {activePage === "dashboard"
                  ? activeTab === "allRecords"
                    ? "All Wedding Records"
                    : activeTab === "all"
                      ? "Active Wedding Inquiries"
                      : activeTab === "completed"
                        ? "Completed Weddings"
                        : "Recycle Track Storage"
                  : activePage === "masterControl"
                    ? "Master Control Sheet"
                    : activePage === "budgetPlanner"
                      ? "Wedding Budget Planner"
                      : activePage === "weddingAgenda"
                        ? "Wedding Agenda"
                        : activePage === "vendorContactSheets"
                          ? "Vendor Contact Sheets"
                          : activePage === "customers"
                            ? "Customer Management"
                            : activePage === "payments"
                              ? "Payment Management"
                              : activePage === "vendors"
                                ? "Vendor Management"
                                : activePage === "calendar"
                                  ? "Wedding Calendar"
                                  : "Wedding Management"}
              </p>

              <div className="shrink-0 text-right">
                <p className="text-[8px] font-bold uppercase tracking-wider text-fuchsia-800">
                  Sri Lanka
                </p>
                <p className="text-[10px] font-bold text-fuchsia-950 whitespace-nowrap">
                  {currentSLTime}
                </p>
              </div>
            </div>

            {/* Upcoming wedding alerts - mobile */}
            {upcomingWeddings.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsWeddingAlertModalOpen(true)}
                  className="rounded-full bg-rose-100/90 px-2.5 py-1 text-[10px] font-bold text-rose-700 border border-rose-200"
                >
                  🔔 {upcomingWeddings.length} Within 14 Days
                </button>

                {urgentUpcomingWeddings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsWeddingAlertModalOpen(true)}
                    className="rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-bold text-white"
                  >
                    🚨 {urgentUpcomingWeddings.length} Within 7 Days
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center justify-between gap-2">
  <div className="flex items-center gap-3">

    {/* DESKTOP SIDEBAR TOGGLE */}
    <button
      type="button"
      aria-label={
        isDesktopSidebarOpen
          ? "Hide sidebar"
          : "Show sidebar"
      }
      aria-expanded={isDesktopSidebarOpen}
      aria-controls="desktop-sidebar"
      title={
        isDesktopSidebarOpen
          ? "Hide sidebar"
          : "Show sidebar"
      }
      onClick={() => {
        const nextState = !isDesktopSidebarOpen;

        setIsDesktopSidebarOpen(nextState);

        try {
          localStorage.setItem(
            "chathu_desktop_sidebar_open",
            String(nextState),
          );
        } catch (error) {
          console.error("Unable to save sidebar preference:", error);
        }
      }}
      className="w-11 h-11 shrink-0 rounded-2xl bg-white/60 hover:bg-fuchsia-100 hover:text-fuchsia-800 border border-white/50 shadow-sm flex items-center justify-center text-fuchsia-950 active:scale-95 transition-all duration-200 cursor-pointer"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="2"
        />

        <path d="M9 3v18" />

        {isDesktopSidebarOpen ? (
          <path d="m16 9-3 3 3 3" />
        ) : (
          <path d="m13 9 3 3-3 3" />
        )}
      </svg>
    </button>
              <img
                src="/official Logo.png"
                alt="Chathu Wedding Planners"
                className="w-12 h-12 object-contain rounded-full shadow-sm"
              />

              <div>
                <h1 className="text-xl font-bold tracking-wide text-fuchsia-950">
                  Chathu Wedding Planners
                </h1>

                <p className="text-xs text-fuchsia-900 mt-0.5 uppercase tracking-wider">
                  {activeTab === "allRecords"
                    ? "ALL WEDDING RECORDS"
                    : activeTab === "all"
                      ? "ACTIVE WEDDING INQUIRIES"
                      : activeTab === "completed"
                        ? "COMPLETED WEDDINGS"
                        : "RECYCLE TRACK STORAGE"}
                </p>
                {upcomingWeddings.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setIsWeddingAlertModalOpen(true)}
                      className="inline-flex items-center gap-2 bg-rose-100/90 backdrop-blur-md text-rose-700 px-3 py-1 rounded-full text-[10px] md:text-xs font-black animate-pulse shadow-sm border border-rose-200 hover:bg-rose-200 hover:scale-105 active:scale-95 transition"
                    >
                      🔔 {upcomingWeddings.length} Within 14 Days
                    </button>

                    {urgentUpcomingWeddings.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsWeddingAlertModalOpen(true)}
                        className="inline-flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full text-[10px] md:text-xs font-black animate-pulse shadow-sm border border-red-700 hover:bg-red-700 hover:scale-105 active:scale-95 transition"
                      >
                        🚨 {urgentUpcomingWeddings.length} Within 7 Days
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
              <div className="text-right leading-tight max-w-[105px] md:max-w-none">
                <p className="text-[8px] md:text-[10px] uppercase tracking-wider font-bold text-fuchsia-900">
                  Sri Lanka
                </p>

                <p className="text-[9px] md:text-sm font-bold text-fuchsia-950 whitespace-nowrap">
                  {currentSLTime}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="px-2 md:px-3 py-2 rounded-xl bg-white/40 hover:bg-white/60 text-fuchsia-900 text-[10px] md:text-xs font-bold border border-white/40"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {isMobileSidebarOpen && (
          <div className="fixed inset-0 z-[999999] md:hidden">
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
              onClick={() => setIsMobileSidebarOpen(false)}
            />

            <div className="absolute left-0 top-0 h-full w-[82%] max-w-sm bg-white/90 backdrop-blur-2xl shadow-2xl border-r border-white/50 p-5 animate-scale-in">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <img
                    src="/official Logo.png"
                    alt="Chathu Wedding Planners"
                    className="w-10 h-10 md:w-12 md:h-12 object-contain rounded-full shadow-sm shrink-0"
                  />

                  <div className="min-w-0 flex-1">
                    <h1 className="text-sm md:text-xl font-black tracking-wide text-fuchsia-950 truncate">
                      Chathu Wedding Planners
                    </h1>
                    <p className="text-[9px] md:text-xs text-fuchsia-900 mt-0.5 uppercase tracking-wider truncate">
                      Admin Menu
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="w-9 h-9 rounded-full bg-rose-50 text-rose-600 font-black"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2">
                {[
                  { key: "dashboard", label: "Dashboard", icon: "🏠" },
                  { key: "customers", label: "Customers", icon: "👰" },
                  {
                    key: "masterControl",
                    label: "Master Control Sheet",
                    icon: "📋",
                  },
                  {
                    key: "budgetPlanner",
                    label: "Wedding Budget Planner",
                    icon: "💰",
                  },
                  {
                    key: "weddingAgenda",
                    label: "Wedding Agenda",
                    icon: "📅",
                  },
                  {
                    key: "vendorContactSheets",
                    label: "Vendor Contact Sheets",
                    icon: "📇",
                  },
                  { key: "vendors", label: "Vendors", icon: "🤝" },
                  { key: "payments", label: "Payments", icon: "💳" },
                  { key: "packages", label: "Our Packages PDF", icon: "📦" },
                  { key: "priceGuide", label: "Price Guide Site", icon: "🌐" },
                ].map((nav) => (
                  <button
                    key={nav.key}
                    type="button"
                    onClick={() => navigateToPage(nav.key)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-black transition ${
                      activePage === nav.key
                        ? "bg-emerald-100 text-emerald-800 shadow-sm"
                        : "bg-white/60 text-gray-700 hover:bg-white"
                    }`}
                  >
                    <span className="text-lg">{nav.icon}</span>
                    <span>{nav.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-1 min-h-0 min-w-0">
  <div
    id="desktop-sidebar"
    aria-hidden={!isDesktopSidebarOpen}
    inert={!isDesktopSidebarOpen}
    className={`hidden md:flex shrink-0 h-[calc(100vh-88px)] sticky top-[88px] bg-white/70 backdrop-blur-2xl flex-col overflow-hidden transition-all duration-300 ease-in-out ${
      isDesktopSidebarOpen
        ? "w-72 p-5 border-r border-white/40 shadow-xl opacity-100 overflow-y-auto"
        : "w-0 p-0 border-0 shadow-none opacity-0 pointer-events-none"
    }`}
  >
    <div className="mb-10 shrink-0"></div>

            <div className="space-y-2 min-w-[248px] shrink-0">
              <button
                onClick={() => navigateToPage("dashboard")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition ${activePage === "dashboard" ? "bg-emerald-100 text-emerald-800" : "hover:bg-white/60 text-gray-700"}`}
              >
                🏠 Dashboard
              </button>

              <button
                onClick={() => navigateToPage("customers")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition ${activePage === "customers" ? "bg-emerald-100 text-emerald-800" : "hover:bg-white/60 text-gray-700"}`}
              >
                👰 Customers
              </button>

              <button
                onClick={() => navigateToPage("masterControl")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition ${
                  activePage === "masterControl"
                    ? "bg-emerald-100 text-emerald-800"
                    : "hover:bg-white/60 text-gray-700"
                }`}
              >
                📋 Wedding Management
              </button>

              <button
                onClick={() => navigateToPage("budgetPlanner")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition text-left whitespace-nowrap ${
                  activePage === "budgetPlanner"
                    ? "bg-emerald-100 text-emerald-800"
                    : "hover:bg-white/60 text-gray-700"
                }`}
              >
                💰 Wedding Budget Planner
              </button>

              <button
                onClick={() => navigateToPage("weddingAgenda")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition ${
                  activePage === "weddingAgenda"
                    ? "bg-emerald-100 text-emerald-800"
                    : "hover:bg-white/60 text-gray-700"
                }`}
              >
                📅 Wedding Agenda
              </button>

              <button
                type="button"
                onClick={() => navigateToPage("vendorContactSheets")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition ${
                  activePage === "vendorContactSheets"
                    ? "bg-emerald-100 text-emerald-800"
                    : "hover:bg-white/60 text-gray-700"
                }`}
              >
                📇 Vendor Contact Sheets
              </button>

              <button
                onClick={() => navigateToPage("vendors")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition ${activePage === "vendors" ? "bg-emerald-100 text-emerald-800" : "hover:bg-white/60 text-gray-700"}`}
              >
                🤝 Vendors
              </button>

              <button
                onClick={() => navigateToPage("payments")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition ${
                  activePage === "payments"
                    ? "bg-emerald-100 text-emerald-800"
                    : "hover:bg-white/60 text-gray-700"
                }`}
              >
                💳 Payments
              </button>

              <button
                onClick={() => navigateToPage("packages")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition ${activePage === "packages" ? "bg-emerald-100 text-emerald-800" : "hover:bg-white/60 text-gray-700"}`}
              >
                📦 Our Packages PDF
              </button>

              <button
                onClick={() => navigateToPage("priceGuide")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition ${
                  activePage === "priceGuide"
                    ? "bg-emerald-100 text-emerald-800"
                    : "hover:bg-white/60 text-gray-700"
                }`}
              >
                🌐 Price Guide Site
              </button>
            </div>
          </div>

          <div className="relative z-10 flex-1 min-w-0 overflow-x-hidden pb-10">
            {/* RESPONSIVE SUCCESS / ERROR TOAST */}
            {mounted &&
              toast.show &&
              createPortal(
                <div
                  role={toast.type === "delete" ? "alert" : "status"}
                  aria-live={toast.type === "delete" ? "assertive" : "polite"}
                  className="fixed top-[112px] md:top-6 left-1/2 -translate-x-1/2 z-[2147483647] w-[calc(100%-24px)] max-w-[420px] pointer-events-none"
                >
                  <div
                    className={`relative overflow-hidden rounded-2xl border bg-white shadow-[0_12px_35px_rgba(0,0,0,0.16)] pointer-events-auto animate-notification ${
                      toast.type === "delete"
                        ? "border-rose-200"
                        : "border-emerald-200"
                    }`}
                  >
                    <div className="flex items-start gap-3 px-4 py-3.5">
                      {/* Status icon */}
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          toast.type === "delete"
                            ? "bg-rose-500"
                            : "bg-emerald-500"
                        }`}
                      >
                        {toast.type === "delete" ? (
                          <span className="text-white text-lg font-black">
                            !
                          </span>
                        ) : (
                          <span className="text-white text-lg font-black">
                            ✓
                          </span>
                        )}
                      </div>

                      {/* Notification text */}
                      <div className="flex-1 min-w-0 pt-0.5">
                        <p className="text-[13px] md:text-sm font-semibold text-slate-800 leading-relaxed break-words whitespace-pre-wrap">
                          {toast.message}
                        </p>
                      </div>

                      {/* Close button */}
                      <button
                        type="button"
                        aria-label="Dismiss notification"
                        onClick={() =>
                          setToast({
                            show: false,
                            message: "",
                            type: "success",
                          })
                        }
                        className="shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <span className="text-xl leading-none">×</span>
                      </button>
                    </div>

                    {/* Notification duration progress bar */}
                    <div
                      className={`h-1 w-full ${
                        toast.type === "delete"
                          ? "bg-rose-100"
                          : "bg-emerald-100"
                      }`}
                    >
                      <div
                        key={`${toast.type}-${toast.message}`}
                        className={`h-full ${
                          toast.type === "delete"
                            ? "bg-rose-500"
                            : "bg-emerald-500"
                        }`}
                        style={{
                          width: "100%",
                          animation: "toastProgress 4.5s linear forwards",
                        }}
                      />
                    </div>
                  </div>
                </div>,
                document.body,
              )}

            {activePage === "dashboard" && (
              <>
                <div className="hidden md:block relative z-[100] max-w-[98%] mx-auto mt-4 bg-white/90 backdrop-blur-xl border border-gray-100 rounded-2xl shadow-sm p-3 overflow-visible">
                  <div className="flex items-center gap-3 w-full">
                    <div className="flex-[1.8] min-w-[260px]">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1 px-1">
                        Search
                      </label>

                      <input
                        type="text"
                        placeholder="Search by couple name, wedding date or contact no..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                      />
                    </div>

                    <div className="w-[150px]">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1 px-1">
                        Wedding Date From
                      </label>

                      <input
                        type="date"
                        value={filters.weddingDateFrom}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            weddingDateFrom: e.target.value,
                          })
                        }
                        className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                      />
                    </div>

                    <div className="w-[150px]">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1 px-1">
                        Wedding Date To
                      </label>

                      <input
                        type="date"
                        value={filters.weddingDateTo}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            weddingDateTo: e.target.value,
                          })
                        }
                        className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                      />
                    </div>

                    <div className="w-[150px]">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1 px-1">
                        Search By Month
                      </label>

                      <input
                        type="month"
                        value={filters.weddingMonth}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            weddingMonth: e.target.value,
                          })
                        }
                        className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                      />
                    </div>

                    <div className="relative w-[190px]">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1 px-1">
                        Service Types
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setIsFilterServiceDropdownOpen(
                            !isFilterServiceDropdownOpen,
                          )
                        }
                        className="w-full p-2.5 bg-white border rounded-xl text-sm outline-none text-left flex items-center justify-between focus:ring-2 focus:ring-fuchsia-300"
                      >
                        <span className="truncate">
                          {filters.serviceType?.length > 0
                            ? `${filters.serviceType.length} service(s)`
                            : "All Service Types"}
                        </span>
                        <span className="text-gray-400">▾</span>
                      </button>

                      {isFilterServiceDropdownOpen && (
                        <div className="absolute left-0 top-full z-[99999] mt-2 w-full bg-white border border-gray-100 rounded-xl shadow-xl p-2 space-y-1">
                          {SERVICE_TYPE_OPTIONS.map((service) => (
                            <label
                              key={service}
                              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-emerald-50 cursor-pointer text-sm"
                            >
                              <input
                                type="checkbox"
                                checked={filters.serviceType?.includes(service)}
                                onChange={(e) => {
                                  const current = filters.serviceType || [];

                                  setFilters({
                                    ...filters,
                                    serviceType: e.target.checked
                                      ? [...current, service]
                                      : current.filter((s) => s !== service),
                                  });
                                }}
                                className="accent-emerald-600"
                              />

                              <span className="font-medium text-gray-700">
                                {service}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="w-[160px]">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1 px-1">
                        Wedding Types
                      </label>
                      <select
                        value={filters.weddingType}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            weddingType: e.target.value,
                          })
                        }
                        className="w-[160px] p-2.5 bg-white border rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                      >
                        <option value="">All Wedding Types</option>
                        <option value="One day">One day</option>
                        <option value="Two days">Two days</option>
                      </select>
                    </div>

                    <div className="w-[135px]">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1 px-1">
                        Status
                      </label>
                      <select
                        value={filters.status}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            status: e.target.value,
                          })
                        }
                        className="w-[135px] p-2.5 bg-white border rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                      >
                        <option value="">All Status</option>
                        <option value="Inquiry">Inquiry</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={clearSearchAndFilters}
                      className="w-[130px] px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-bold hover:bg-gray-200 transition mt-5"
                    >
                      Clear
                    </button>

                    {/* <div className="ml-auto whitespace-nowrap text-xs font-bold text-gray-400">
                      Showing {filteredRecordsDisplay.length} of{" "}
                      {activeRecordsDisplay.length}
                    </div> */}
                  </div>
                </div>

                <div className="md:hidden max-w-[94%] mx-auto mt-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Search by name, date or contact..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-1 p-3 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/50 shadow-sm text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                    />

                    <button
                      type="button"
                      onClick={() => setIsMobileFilterOpen(true)}
                      className="w-12 h-12 rounded-2xl bg-white/85 backdrop-blur-xl border border-white/50 shadow-sm flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-5 h-5 text-gray-700"
                      >
                        <line x1="4" y1="21" x2="4" y2="14"></line>
                        <line x1="4" y1="10" x2="4" y2="3"></line>
                        <line x1="12" y1="21" x2="12" y2="12"></line>
                        <line x1="12" y1="8" x2="12" y2="3"></line>
                        <line x1="20" y1="21" x2="20" y2="16"></line>
                        <line x1="20" y1="12" x2="20" y2="3"></line>

                        <line x1="1" y1="14" x2="7" y2="14"></line>
                        <line x1="9" y1="8" x2="15" y2="8"></line>
                        <line x1="17" y1="16" x2="23" y2="16"></line>
                      </svg>
                    </button>
                  </div>

                  <div className="mt-3">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 px-1">
                      Search by wedding date(mm/dd/yyyy)
                    </label>

                    <input
                      type="date"
                      value={filters.weddingDate}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          weddingDate: e.target.value,
                        })
                      }
                      className="w-full p-3 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/50 shadow-sm text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                    />
                  </div>
                </div>

                <div className="max-w-[98%] mx-auto mt-4 flex justify-start gap-2 bg-white/30 backdrop-blur-lg border border-white/30 rounded-2xl p-3 shadow-lg">
                  <button
                    onClick={openAddModal}
                    className="bg-white text-fuchsia-500 border border-fuchsia-200 font-semibold px-4 py-2 rounded-lg shadow hover:bg-fuchsia-50 transition text-sm"
                  >
                    + New Inquiry
                  </button>

                  <button
                    onClick={() => setIsCalendarOpen(true)}
                    className="bg-fuchsia-200 text-black font-semibold px-4 py-2 rounded-lg shadow hover:bg-fuchsia-300 transition text-sm"
                  >
                    📅 Calendar
                  </button>
                </div>

                {/* DASHBOARD LOADING OVERLAY */}
                {tabLoading && (
                  <div className="fixed inset-0 z-[999999] bg-black/20 backdrop-blur-[2px] flex items-center justify-center">
                    <div className="bg-white rounded-3xl shadow-2xl border border-white/60 px-8 py-7 flex flex-col items-center min-w-[220px]">
                      <div className="w-10 h-10 border-4 border-fuchsia-100 border-t-fuchsia-700 rounded-full animate-spin" />

                      <p className="mt-4 text-sm font-black text-fuchsia-950">
                        Loading Wedding Records...
                      </p>

                      <p className="mt-1 text-xs font-semibold text-gray-400">
                        Please wait
                      </p>
                    </div>
                  </div>
                )}

                {upcomingWeddings.length > 0 && (
                  <div className="max-w-[98%] mx-auto mt-5 bg-gradient-to-r from-rose-500/10 to-pink-500/10 backdrop-blur-xl border border-rose-200 rounded-3xl shadow-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-rose-200/50 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-black text-rose-700 flex items-center gap-2">
                          🔔 Upcoming Weddings
                        </h3>

                        <p className="text-xs text-rose-500 mt-1">
                          Weddings happening within next 14 days
                        </p>
                      </div>

                      <div className="bg-rose-600 text-white text-sm font-black px-3 py-1 rounded-full animate-pulse">
                        {upcomingWeddings.length}
                      </div>
                    </div>

                    <div className="divide-y divide-rose-100">
                      {upcomingWeddings.map((item) => {
                        const daysLeft = getWeddingDaysLeft(item.wedding_date);

                        return (
                          <div
                            key={item.id}
                            className="p-4 hover:bg-white/30 transition"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <button
                                  type="button"
                                  onClick={() => openCustomerInDashboard(item)}
                                  className="font-black text-gray-900 text-sm md:text-base
             text-left cursor-pointer hover:text-fuchsia-700
             hover:underline underline-offset-4 transition-colors"
                                  title="Click to view wedding record"
                                >
                                  {item.couple_name}
                                </button>

                                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-gray-600">
                                  <span>
                                    📅{" "}
                                    {moment(item.wedding_date).format(
                                      "MMMM D, YYYY",
                                    )}
                                  </span>

                                  <span>•</span>

                                  <span>
                                    🏨 {item.hotel || "Venue not added"}
                                  </span>
                                </div>
                              </div>

                              <div
                                className={`px-3 py-1 rounded-full text-xs font-black shrink-0 ${
                                  daysLeft <= 3
                                    ? "bg-red-600 text-white animate-pulse"
                                    : "bg-rose-100 text-rose-700"
                                }`}
                              >
                                {daysLeft === 0
                                  ? "TODAY"
                                  : daysLeft === 1
                                    ? "1 DAY LEFT"
                                    : `${daysLeft} DAYS LEFT`}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* DASHBOARD TAB SEGMENT CONSOLE NAVIGATION BAR */}
                <div className="max-w-[98%] mx-auto mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 md:border-b bg-white/50 md:bg-transparent backdrop-blur-xl md:backdrop-blur-none rounded-3xl md:rounded-none p-3 md:p-0 shadow-xl md:shadow-none border border-white/40 md:border-0">
                  <div className="grid grid-cols-2 gap-3 w-full md:flex md:flex-wrap">
                    {/* ACTIVE INQUIRIES */}
                    <button
                      onClick={() => handleTabChange("all")}
                      className={`min-w-0 min-h-[68px] py-3 px-3 md:px-4 rounded-2xl md:rounded-none font-bold text-[11px] sm:text-xs md:text-lg transition-all border-2 md:border-0 md:border-b-2 flex items-center justify-center md:justify-start gap-2 text-center md:text-left shadow-sm md:shadow-none active:scale-[0.98] ${
                        activeTab === "all"
                          ? "bg-fuchsia-100 text-fuchsia-950 border-fuchsia-400 shadow-md"
                          : "bg-white text-gray-700 border-gray-200 hover:border-fuchsia-300 hover:bg-fuchsia-50"
                      }`}
                    >
                      <span className="shrink-0">❤️</span>
                      <span>
                        <span className="md:hidden">Active Inquiries</span>
                        <span className="hidden md:inline">
                          Active Wedding Inquiries
                        </span>
                      </span>
                    </button>

                    {/* COMPLETED WEDDINGS */}
                    <button
                      onClick={() => handleTabChange("completed")}
                      className={`min-w-0 min-h-[68px] py-3 px-3 md:px-4 rounded-2xl md:rounded-none font-bold text-[11px] sm:text-xs md:text-lg transition-all border-2 md:border-0 md:border-b-2 flex items-center justify-center md:justify-start gap-2 text-center md:text-left shadow-sm md:shadow-none active:scale-[0.98] ${
                        activeTab === "completed"
                          ? "bg-fuchsia-100 text-fuchsia-950 border-fuchsia-400 shadow-md"
                          : "bg-white text-gray-700 border-gray-200 hover:border-fuchsia-300 hover:bg-fuchsia-50"
                      }`}
                    >
                      <span className="shrink-0">✨</span>
                      <span>
                        <span className="md:hidden">Completed</span>
                        <span className="hidden md:inline">
                          Completed Weddings
                        </span>
                      </span>
                    </button>

                    {/* ALL RECORDS */}
                    <button
                      onClick={() => handleTabChange("allRecords")}
                      className={`min-w-0 min-h-[68px] py-3 px-3 md:px-4 rounded-2xl md:rounded-none font-bold text-[11px] sm:text-xs md:text-lg transition-all border-2 md:border-0 md:border-b-2 flex items-center justify-center md:justify-start gap-2 text-center md:text-left shadow-sm md:shadow-none active:scale-[0.98] ${
                        activeTab === "allRecords"
                          ? "bg-fuchsia-100 text-fuchsia-950 border-fuchsia-400 shadow-md"
                          : "bg-white text-gray-700 border-gray-200 hover:border-fuchsia-300 hover:bg-fuchsia-50"
                      }`}
                    >
                      <span className="shrink-0">📁</span>
                      <span>All Records</span>
                    </button>

                    {/* DELETED RECORDS */}
                    <button
                      onClick={() => handleTabChange("trash")}
                      className={`min-w-0 min-h-[68px] py-3 px-3 md:px-4 rounded-2xl md:rounded-none font-bold text-[11px] sm:text-xs md:text-lg transition-all border-2 md:border-0 md:border-b-2 flex items-center justify-center md:justify-start gap-2 text-center md:text-left shadow-sm md:shadow-none active:scale-[0.98] ${
                        activeTab === "trash"
                          ? "bg-fuchsia-100 text-fuchsia-950 border-fuchsia-400 shadow-md"
                          : "bg-white text-gray-700 border-gray-200 hover:border-fuchsia-300 hover:bg-fuchsia-50"
                      }`}
                    >
                      <span className="shrink-0">🗑️</span>
                      <span>
                        <span className="md:hidden">Deleted</span>
                        <span className="hidden md:inline">
                          Deleted Records
                        </span>
                      </span>

                      {deletedRecords.length > 0 && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full font-black animate-pulse ${
                            activeTab === "trash"
                              ? "bg-white text-amber-700 md:bg-amber-600 md:text-white"
                              : "bg-amber-600 text-white"
                          }`}
                        >
                          {deletedRecords.length}
                        </span>
                      )}
                    </button>
                  </div>

                  {activeTab === "trash" && deletedRecords.length > 0 && (
                    <button
                      onClick={() =>
                        setDeleteModal({
                          show: true,
                          id: null,
                          name: "All Trash Folders",
                          type: "all",
                        })
                      }
                      className="w-full md:w-auto mb-0 md:mb-0 bg-gradient-to-r from-red-600 to-rose-700 text-white text-xs font-black px-4 py-3 md:py-2 rounded-2xl md:rounded-xl shadow-md shadow-red-100 hover:brightness-110 active:scale-95 transition flex items-center justify-center gap-1.5"
                    >
                      💥 Clear All Deleted Records
                    </button>
                  )}
                </div>

                {selectedCustomerRecord && (
                  <div className="max-w-[98%] mx-auto mt-4 bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div>
                      <p className="text-xs font-black uppercase text-emerald-700">
                        Showing selected customer
                      </p>
                      <p className="text-sm font-bold text-gray-800">
                        {selectedCustomerRecord.couple_name}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedCustomerRecord(null)}
                      className="px-4 py-2 rounded-xl bg-white text-emerald-700 border border-emerald-200 text-xs font-black hover:bg-emerald-100 transition"
                    >
                      Show All Records
                    </button>
                  </div>
                )}

                <main className="max-w-[98%] mx-auto mt-4">
                  {filteredRecordsDisplay.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl shadow border border-gray-100">
                      <p className="text-gray-400 text-sm font-medium">
                        {activeTab === "trash"
                          ? "Your Deleted Records folder is completely empty."
                          : "No wedding records found in this segment."}
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Desktop Table View Container - Patched Layout constraints */}
                      <div className="hidden lg:block bg-white shadow-md rounded-xl border border-gray-100 w-full clear-both overflow-hidden">
                        <div className="max-h-[68vh] overflow-auto">
                          <table className="w-full text-left border-collapse min-w-max table-auto bg-white rounded-xl">
                            <thead className="sticky top-0 z-30">
                              <tr
                                className={`${activeTab === "trash" ? "bg-fuchsia-50 text-fuchsia-950" : "bg-fuchsia-50 text-fuchsia-900"} md:text-[15px] uppercase font-bold border-b border-gray-200`}
                              >
                                <th className="p-3 text-center w-12 bg-inherit">
                                  #
                                </th>
                                <th className="sticky left-0 z-40 p-3 bg-fuchsia-50 shadow-sm">
                                  Couple Name
                                </th>
                                <th className="p-3 bg-inherit">Wedding Date</th>
                                <th className="p-3 bg-inherit">Hotel</th>
                                <th className="p-3 bg-inherit">Service Type</th>
                                <th className="p-3 bg-inherit">Wedding Type</th>
                                {activeTab !== "completed" && (
                                  <>
                                    <th className="p-3 text-center bg-inherit">
                                      Guests
                                    </th>
                                    <th className="p-3 bg-inherit">
                                      Bridesmaid
                                    </th>
                                  </>
                                )}
                                <th className="p-3 bg-inherit">Contact No.</th>
                                <th className="p-3 text-right bg-inherit">
                                  Package Price
                                </th>
                                <th className="p-3 text-right bg-inherit">
                                  Discount
                                </th>
                                <th className="p-3 text-right bg-inherit">
                                  Transport Cost
                                </th>
                                <th className="p-3 text-right bg-inherit">
                                  Agreed Price
                                </th>
                                <th className="p-3 text-right bg-inherit">
                                  Advance Paid
                                </th>
                                <th className="p-3 text-right bg-inherit">
                                  Pending Balance
                                </th>
                                <th className="p-3 text-right bg-inherit">
                                  Paid Details
                                </th>

                                <th className="p-3 text-right bg-inherit">
                                  Total Paid
                                </th>
                                <th className="p-3 text-center bg-inherit">
                                  Status
                                </th>
                                <th className="p-3 bg-inherit">Remarks</th>
                                <th className="sticky right-0 z-40 p-3 text-center w-36 bg-fuchsia-50 shadow-sm">
                                  {activeTab === "trash"
                                    ? "Restore / Wipe"
                                    : "Actions"}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 md:text-sm bg-white">
                              {paginatedRecordsDisplay.map((item, index) => {
                                const countryInfo = getCountryDisplay(
                                  item.country,
                                );
                                return (
                                  <tr
                                    key={item.id}
                                    onClick={() =>
                                      toggleRecordHighlight(item.id)
                                    }
                                    className={`cursor-pointer transition ${
                                      Number(highlightedRecordId) ===
                                      Number(item.id)
                                        ? "bg-amber-100 ring-2 ring-amber-300 shadow-inner"
                                        : "bg-white hover:bg-gray-50/80"
                                    }`}
                                  >
                                    <td className="p-3 text-center font-medium text-gray-400">
                                      {(currentPage - 1) * recordsPerPage +
                                        index +
                                        1}
                                    </td>
                                    <td className="sticky left-0 z-20 p-3 font-bold text-gray-900 bg-white shadow-sm">
                                      <div className="flex items-center gap-2">
                                        <span
                                          className="emoji-flag text-base select-none"
                                          title={countryInfo.name}
                                        >
                                          {countryInfo.flag}
                                        </span>
                                        <span>{item.couple_name}</span>
                                      </div>
                                    </td>
                                    <td className="p-3 text-gray-600 font-medium">
                                      {item.wedding_type === "Two days" ? (
                                        <div className="space-y-1 min-w-[140px]">
                                          <div>
                                            <div className="flex items-center gap-2">
                                              <span className="text-[10px] font-black text-fuchsia-600">
                                                DAY 1
                                              </span>

                                              {item.function_time && (
                                                <span className="text-[9px] font-bold text-gray-400">
                                                  {item.function_time}
                                                </span>
                                              )}
                                            </div>

                                            <div>
                                              {item.wedding_date || "—"}
                                            </div>
                                          </div>

                                          <div>
                                            <div className="flex items-center gap-2">
                                              <span className="text-[10px] font-black text-purple-600">
                                                DAY 2
                                              </span>

                                              {item.function_time_2 && (
                                                <span className="text-[9px] font-bold text-gray-400">
                                                  {item.function_time_2}
                                                </span>
                                              )}
                                            </div>

                                            <div>
                                              {item.wedding_date_2 || "—"}
                                            </div>
                                          </div>
                                        </div>
                                      ) : (
                                        <div>
                                          <div>{item.wedding_date || "—"}</div>

                                          {item.function_time && (
                                            <div className="text-[10px] font-semibold text-gray-400 mt-0.5">
                                              {item.function_time}
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </td>
                                    <td className="p-3 max-w-[240px]">
                                      {item.wedding_type === "Two days" ? (
                                        <div className="space-y-2">
                                          <div className="whitespace-normal break-words">
                                            <span className="text-[10px] font-black text-fuchsia-600">
                                              DAY 1
                                            </span>
                                            <div>{item.hotel || "—"}</div>
                                          </div>

                                          <div className="whitespace-normal break-words">
                                            <span className="text-[10px] font-black text-purple-600">
                                              DAY 2
                                            </span>
                                            <div>{item.hotel_2 || "—"}</div>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="whitespace-normal break-words leading-snug">
                                          {item.hotel || "—"}
                                        </div>
                                      )}
                                    </td>
                                    <td className="p-3">
                                      {item.wedding_type === "Two days" ? (
                                        <div className="rounded-lg border border-fuchsia-100 bg-fuchsia-50 px-2 py-1">
                                          <div className="text-[10px] font-black text-fuchsia-600">
                                            DAY 1
                                          </div>

                                          <div className="text-xs font-semibold text-gray-800 whitespace-normal">
                                            {item.service_type || "—"}
                                          </div>
                                        </div>
                                      ) : (
                                        <span className="bg-gray-100 px-3 py-1 rounded-lg whitespace-nowrap">
                                          {item.service_type || "—"}
                                        </span>
                                      )}

                                      {(() => {
                                        const prices =
                                          typeof item.service_prices ===
                                          "string"
                                            ? JSON.parse(
                                                item.service_prices || "{}",
                                              )
                                            : item.service_prices || {};

                                        const discounts =
                                          typeof item.service_discounts ===
                                          "string"
                                            ? JSON.parse(
                                                item.service_discounts || "{}",
                                              )
                                            : item.service_discounts || {};

                                        const services = item.service_type
                                          ? String(item.service_type)
                                              .split(",")
                                              .map((s) => s.trim())
                                              .filter(Boolean)
                                          : [];

                                        const getFinalServicePrice = (
                                          service,
                                        ) => {
                                          const price = Number(
                                            prices[service] || 0,
                                          );
                                          const discount = discounts[service];

                                          if (
                                            !discount ||
                                            Number(discount.value || 0) <= 0
                                          ) {
                                            return price;
                                          }

                                          const discountAmount =
                                            discount.type === "fixed"
                                              ? Number(discount.value || 0)
                                              : (price *
                                                  Number(discount.value || 0)) /
                                                100;

                                          return Math.max(
                                            price - discountAmount,
                                            0,
                                          );
                                        };

                                        return services.length > 1 ? (
                                          <div className="mt-1 space-y-0.5">
                                            {services.map((service) => (
                                              <div
                                                key={service}
                                                className="text-[10px] text-gray-500 font-semibold"
                                              >
                                                {service}
                                                {getServiceDateLabel(
                                                  item,
                                                  service,
                                                )}
                                                : Rs.{" "}
                                                {getFinalServicePrice(
                                                  service,
                                                ).toLocaleString("en-LK")}
                                                {discounts[service] &&
                                                  Number(
                                                    discounts[service].value ||
                                                      0,
                                                  ) > 0 && (
                                                    <span className="text-gray-500 font-bold ml-1">
                                                      ( Discount -{" "}
                                                      {discounts[service]
                                                        .type === "fixed"
                                                        ? `Rs.${Number(discounts[service].value || 0).toLocaleString("en-LK")}`
                                                        : `${discounts[service].value}%`}
                                                      )
                                                    </span>
                                                  )}
                                              </div>
                                            ))}
                                          </div>
                                        ) : null;
                                      })()}
                                      {item.wedding_type === "Two days" && (
                                        <div className="mt-2 rounded-lg border border-purple-100 bg-purple-50 px-2 py-1">
                                          <div className="text-[10px] font-black text-purple-700">
                                            DAY 2
                                          </div>

                                          <div className="text-xs font-semibold text-gray-800 whitespace-normal">
                                            {item.service_type_2 || "—"}
                                          </div>
                                        </div>
                                      )}
                                    </td>
                                    <td className="p-3 text-gray-600">
                                      {item.wedding_type}
                                    </td>
                                    {activeTab !== "completed" && (
                                      <>
                                        <td className="p-3 text-center font-semibold">
                                          {item.wedding_type === "Two days" ? (
                                            <div className="space-y-1">
                                              <div>
                                                <span className="text-[10px] text-fuchsia-600 font-black">
                                                  D1
                                                </span>{" "}
                                                {item.guest_count || "—"}
                                              </div>

                                              <div>
                                                <span className="text-[10px] text-purple-600 font-black">
                                                  D2
                                                </span>{" "}
                                                {item.guest_count_2 || "—"}
                                              </div>
                                            </div>
                                          ) : (
                                            item.guest_count || "—"
                                          )}
                                        </td>
                                        <td className="p-3 text-gray-600">
                                          {!item.bridesmaid_option ||
                                          item.bridesmaid_option === "-"
                                            ? "—"
                                            : item.bridesmaid_option}
                                        </td>
                                      </>
                                    )}
                                    <td className="p-3 font-mono text-gray-700">
                                      {item.contact_no || "—"}
                                    </td>

                                    <td className="p-3 text-right font-mono font-semibold text-gray-800">
                                      {item.package_price
                                        ? Number(
                                            item.package_price,
                                          ).toLocaleString("en-LK", {
                                            minimumFractionDigits: 2,
                                          })
                                        : "0.00"}
                                    </td>

                                    <td className="p-3 text-right font-mono font-semibold text-purple-700">
                                      {item.discount_type === "percentage"
                                        ? `${item.discount_rate}%`
                                        : `LKR ${Number(item.discount_rate).toLocaleString("en-LK")}`}
                                    </td>

                                    <td className="p-3 text-right font-mono font-semibold">
                                      <span
                                        className={
                                          Number(item.transport_cost || 0) > 0
                                            ? "text-cyan-700"
                                            : "text-gray-300"
                                        }
                                      >
                                        {Number(
                                          item.transport_cost || 0,
                                        ).toLocaleString("en-LK", {
                                          minimumFractionDigits: 2,
                                        })}
                                      </span>
                                    </td>

                                    <td className="p-3 text-right font-mono font-semibold text-gray-900">
                                      {item.agreed_price
                                        ? item.agreed_price.toLocaleString(
                                            "en-LK",
                                            {
                                              minimumFractionDigits: 2,
                                            },
                                          )
                                        : "0.00"}
                                    </td>
                                    <td className="p-3 text-right font-mono font-semibold text-amber-700">
                                      <div>
                                        {item.advance_paid
                                          ? Number(
                                              item.advance_paid,
                                            ).toLocaleString("en-LK", {
                                              minimumFractionDigits: 2,
                                            })
                                          : "0.00"}
                                      </div>

                                      {item.advance_paid_date && (
                                        <div className="text-[10px] text-gray-400 font-sans mt-0.5">
                                          ({item.advance_paid_date})
                                        </div>
                                      )}
                                    </td>
                                    <td className="p-3 text-right font-mono font-bold text-red-600">
                                      {item.pending_payment
                                        ? item.pending_payment.toLocaleString(
                                            "en-LK",
                                            {
                                              minimumFractionDigits: 2,
                                            },
                                          )
                                        : "0.00"}
                                    </td>

                                    <td className="p-3 text-right">
                                      <div className="text-[10px] space-y-1">
                                        {Number(item.advance_paid || 0) > 0 && (
                                          <div className="rounded-lg bg-amber-50 border border-amber-100 px-2 py-1 text-left">
                                            <div className="font-black text-amber-700">
                                              Booking Advance: Rs.{" "}
                                              {Number(
                                                item.advance_paid || 0,
                                              ).toLocaleString("en-LK")}
                                            </div>
                                            <div className="text-gray-400 font-semibold">
                                              {item.advance_paid_date ||
                                                "No date"}
                                            </div>
                                          </div>
                                        )}

                                        {paymentTransactions
                                          .filter(
                                            (p) =>
                                              Number(p.inquiry_id) ===
                                              Number(item.id),
                                          )
                                          .map((payment) => (
                                            <div
                                              key={payment.id}
                                              className="rounded-lg bg-emerald-50 border border-emerald-100 px-2 py-1 text-left"
                                            >
                                              <div className="font-black text-emerald-700">
                                                Partial: Rs.{" "}
                                                {Number(
                                                  payment.amount || 0,
                                                ).toLocaleString("en-LK")}
                                              </div>
                                              <div className="text-gray-400 font-semibold">
                                                {payment.payment_date ||
                                                  "No date"}
                                              </div>
                                            </div>
                                          ))}
                                      </div>
                                    </td>

                                    <td className="p-3 text-right font-mono font-black">
                                      <div className="inline-flex flex-col bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-100">
                                        <span className="text-emerald-700">
                                          Rs.{" "}
                                          {Number(
                                            item.paid_amount || 0,
                                          ).toLocaleString("en-LK")}
                                        </span>

                                        {Number(item.paid_amount || 0) >=
                                          Number(item.agreed_price || 0) &&
                                          Number(item.agreed_price || 0) >
                                            0 && (
                                            <span className="text-[10px] text-emerald-600 font-bold mt-1">
                                              ✓ Fully Paid
                                            </span>
                                          )}
                                      </div>
                                    </td>

                                    <td className="p-3 text-center">
                                      {activeTab === "trash" ? (
                                        <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-gray-100 text-gray-500">
                                          {item.status}
                                        </span>
                                      ) : (
                                        <StatusDropdown
                                          currentStatus={item.status}
                                          onStatusChange={(newStatus) =>
                                            handleStatusChange(item, newStatus)
                                          }
                                        />
                                      )}
                                    </td>
                                    <td className="p-3 text-gray-500 max-w-xs">
                                      {item.remarks ? (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSelectedRemark(item.remarks)
                                          }
                                          className="max-w-xs truncate text-left text-gray-500 hover:text-fuchsia-600 hover:underline transition"
                                          title="Click to view full remarks"
                                        >
                                          {item.remarks}
                                        </button>
                                      ) : (
                                        "—"
                                      )}
                                    </td>

                                    <td className="sticky right-0 z-20 p-3 text-center bg-white shadow-sm">
                                      {activeTab === "trash" ? (
                                        <div className="flex items-center justify-center gap-2">
                                          <button
                                            onClick={() =>
                                              handleRecoverRecord(item)
                                            }
                                            className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold hover:bg-emerald-100 transition text-[11px]"
                                          >
                                            Recovery
                                          </button>
                                          <button
                                            onClick={() =>
                                              initiateDelete(item, "permanent")
                                            }
                                            className="bg-rose-50 text-rose-600 border border-rose-100 p-1 rounded-lg hover:bg-rose-100 transition"
                                            title="Delete Permanently"
                                          >
                                            ✕
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="flex items-center justify-center gap-2">
                                          {canSendPaymentReminder(item) && (
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                openWhatsAppReminderModal(item);
                                              }}
                                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
                                              title="Send WhatsApp payment reminder"
                                              aria-label={`Send WhatsApp reminder to ${item.couple_name}`}
                                            >
                                              <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                                className="w-4 h-4"
                                              >
                                                <path d="M12.04 2C6.52 2 2.04 6.48 2.04 12c0 1.76.46 3.48 1.34 5L2 22l5.14-1.35A9.94 9.94 0 0012.04 22C17.56 22 22 17.52 22 12S17.56 2 12.04 2zm0 18.18c-1.52 0-3-.41-4.29-1.18l-.31-.18-3.05.8.81-2.97-.2-.31A8.14 8.14 0 013.86 12c0-4.51 3.67-8.18 8.18-8.18 4.5 0 8.14 3.67 8.14 8.18s-3.64 8.18-8.14 8.18zm4.49-6.12c-.25-.12-1.46-.72-1.68-.8-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.96-.14.17-.29.19-.54.07-.24-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.45-1.35-1.69-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.47c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.16 1.73 2.65 4.2 3.71.59.25 1.04.4 1.4.52.59.19 1.13.16 1.55.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.08.14-1.18-.06-.1-.22-.16-.47-.28z" />
                                              </svg>
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              openEditModal(item);
                                            }}
                                            className="text-fuchsia-600 font-bold hover:underline"
                                          >
                                            Edit
                                          </button>
                                          {canGenerateInvoice(item) && (
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                openInvoiceModal(item);
                                              }}
                                              className="text-emerald-600 font-bold hover:underline"
                                            >
                                              📝
                                            </button>
                                          )}
                                          <button
                                            onClick={() =>
                                              initiateDelete(item, "soft")
                                            }
                                            className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition"
                                          >
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              fill="none"
                                              viewBox="0 0 24 24"
                                              strokeWidth={2}
                                              stroke="currentColor"
                                              className="w-4 h-4"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                              />
                                            </svg>
                                          </button>
                                        </div>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Pagination buttons */}
                      {totalPages > 1 && (
                        <div className="flex items-center justify-between gap-3 mt-4 bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-3 shadow-sm">
                          <p className="text-xs font-bold text-gray-500">
                            Page {currentPage} of {totalPages}
                          </p>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={currentPage === 1}
                              onClick={() =>
                                setCurrentPage((p) => Math.max(p - 1, 1))
                              }
                              className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-black disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-200 transition"
                            >
                              ← Previous
                            </button>

                            <button
                              type="button"
                              disabled={currentPage === totalPages}
                              onClick={() =>
                                setCurrentPage((p) =>
                                  Math.min(p + 1, totalPages),
                                )
                              }
                              className="px-4 py-2 rounded-xl bg-fuchsia-200 text-fuchsia-900 text-xs font-black disabled:opacity-40 disabled:cursor-not-allowed hover:bg-fuchsia-300 transition"
                            >
                              Next →
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Mobile Cards View Layout Block */}
                      <div className="block lg:hidden space-y-4">
                        {paginatedRecordsDisplay.map((item, index) => {
                          const countryInfo = getCountryDisplay(item.country);
                          const isExpanded =
                            Number(expandedMobileRecordId) === Number(item.id);

                          return (
                            <div
                              key={item.id}
                              className={`relative rounded-3xl p-4 shadow-lg border space-y-4 transition active:scale-[0.99] ${
                                isExpanded ? "pb-6" : "pb-20"
                              } ${
                                Number(highlightedRecordId) === Number(item.id)
                                  ? "bg-amber-50 border-amber-300 ring-2 ring-amber-300"
                                  : activeTab === "trash"
                                    ? "bg-amber-50 border-amber-100"
                                    : "bg-white/90 border-white/50"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                  <h3 className="text-base font-black text-fuchsia-950">
                                    {(currentPage - 1) * recordsPerPage +
                                      index +
                                      1}
                                    . {countryInfo.flag} {item.couple_name}
                                  </h3>
                                </div>

                                {activeTab !== "trash" && (
                                  <StatusDropdown
                                    currentStatus={item.status}
                                    onStatusChange={(newStatus) =>
                                      handleStatusChange(item, newStatus)
                                    }
                                  />
                                )}
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-2xl bg-blue-50 p-3">
                                  <p className="text-[10px] uppercase font-black text-blue-600">
                                    Wedding Date
                                  </p>

                                  <div className="text-sm font-black text-blue-800 space-y-1">
                                    <p>
                                      {item.wedding_type === "Two days" && (
                                        <span className="text-[10px]">
                                          D1
                                          {item.function_time
                                            ? ` · ${item.function_time}`
                                            : ""}
                                          :{" "}
                                        </span>
                                      )}

                                      {item.wedding_date || "Not added"}
                                    </p>

                                    {item.wedding_type === "One day" &&
                                      item.function_time && (
                                        <p className="text-[10px] text-blue-500">
                                          {item.function_time}
                                        </p>
                                      )}

                                    {item.wedding_type === "Two days" && (
                                      <p>
                                        <span className="text-[10px]">
                                          D2
                                          {item.function_time_2
                                            ? ` · ${item.function_time_2}`
                                            : ""}
                                          :{" "}
                                        </span>

                                        {item.wedding_date_2 || "Not added"}
                                      </p>
                                    )}
                                    {/* Guest Count - Mobile Dashboard */}
                                    <div className="pt-2 mt-2 border-t border-blue-200/70 space-y-1">
                                      <p className="text-[11px] font-bold text-blue-700">
                                        👥{" "}
                                        {item.wedding_type === "Two days"
                                          ? "Day 1 Guests"
                                          : "Guests"}
                                        : {item.guest_count || "Not added"}
                                      </p>

                                      {item.wedding_type === "Two days" && (
                                        <p className="text-[11px] font-bold text-blue-700">
                                          👥 Day 2 Guests:{" "}
                                          {item.guest_count_2 || "Not added"}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div className="rounded-2xl bg-orange-50 p-3">
                                  <p className="text-[10px] uppercase font-black text-orange-600">
                                    Venue
                                  </p>

                                  <div className="text-sm font-black text-orange-800 break-words space-y-1">
                                    <p>
                                      {item.wedding_type === "Two days" && (
                                        <span className="text-[10px]">
                                          D1:{" "}
                                        </span>
                                      )}
                                      {item.hotel || "Not added"}
                                    </p>

                                    {item.wedding_type === "Two days" && (
                                      <p>
                                        <span className="text-[10px]">
                                          D2:{" "}
                                        </span>
                                        {item.hotel_2 || "Not added"}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedMobileRecordId(
                                    isExpanded ? null : item.id,
                                  );
                                }}
                                className="absolute right-5 bottom-5 w-14 h-14 rounded-full bg-white shadow-[0_10px_30px_rgba(88,28,135,0.22)] border border-fuchsia-100 flex items-center justify-center text-fuchsia-800 font-black text-3xl active:scale-90 transition z-20"
                              >
                                <span
                                  className={`transition-transform duration-300 ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                >
                                  ↓
                                </span>
                              </button>

                              {isExpanded && (
                                <div className="space-y-4 animate-fade-in">
                                  <div className="rounded-2xl bg-gray-50 p-3">
                                    <p className="text-[10px] uppercase font-black text-gray-400">
                                      Service Type
                                    </p>
                                    <p className="text-sm font-bold text-gray-800">
                                      {item.service_type || "—"}
                                    </p>
                                    {item.wedding_type === "Two days" && (
                                      <div className="mt-2 border-t border-gray-200 pt-2">
                                        <p className="text-[10px] uppercase font-black text-purple-500">
                                          Day 2 Service Type
                                        </p>

                                        <p className="text-sm font-bold text-purple-800">
                                          {item.service_type_2 || "—"}
                                        </p>

                                        <p className="text-xs font-semibold text-gray-500 mt-1">
                                          Guests: {item.guest_count_2 || "—"}
                                        </p>
                                      </div>
                                    )}
                                    {(() => {
                                      const prices =
                                        typeof item.service_prices === "string"
                                          ? JSON.parse(
                                              item.service_prices || "{}",
                                            )
                                          : item.service_prices || {};

                                      const discounts =
                                        typeof item.service_discounts ===
                                        "string"
                                          ? JSON.parse(
                                              item.service_discounts || "{}",
                                            )
                                          : item.service_discounts || {};

                                      const getFinalServicePrice = (
                                        service,
                                      ) => {
                                        const price = Number(
                                          prices[service] || 0,
                                        );
                                        const discount = discounts[service];

                                        if (
                                          !discount ||
                                          Number(discount.value || 0) <= 0
                                        ) {
                                          return price;
                                        }

                                        const discountAmount =
                                          discount.type === "fixed"
                                            ? Number(discount.value || 0)
                                            : (price *
                                                Number(discount.value || 0)) /
                                              100;

                                        return Math.max(
                                          price - discountAmount,
                                          0,
                                        );
                                      };

                                      const services = item.service_type
                                        ? String(item.service_type)
                                            .split(",")
                                            .map((s) => s.trim())
                                            .filter(Boolean)
                                        : [];

                                      return services.length > 1 ? (
                                        <div className="mt-2 space-y-1">
                                          {services.map((service) => (
                                            <div
                                              key={service}
                                              className="text-[10px] text-gray-500 font-bold"
                                            >
                                              {service}
                                              {getServiceDateLabel(
                                                item,
                                                service,
                                              )}
                                              : Rs.{" "}
                                              {getFinalServicePrice(
                                                service,
                                              ).toLocaleString("en-LK")}
                                              {discounts[service] &&
                                                Number(
                                                  discounts[service].value || 0,
                                                ) > 0 && (
                                                  <span className="text-gray-500 font-bold ml-1">
                                                    ( Discount -{" "}
                                                    {discounts[service].type ===
                                                    "fixed"
                                                      ? `Rs.${Number(discounts[service].value || 0).toLocaleString("en-LK")}`
                                                      : `${discounts[service].value}%`}
                                                    )
                                                  </span>
                                                )}
                                            </div>
                                          ))}
                                        </div>
                                      ) : null;
                                    })()}
                                  </div>

                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-2xl bg-gray-50 p-3">
                                      <p className="text-[10px] uppercase font-black text-gray-400">
                                        Package
                                      </p>
                                      <p className="text-sm font-black text-gray-800">
                                        Rs.{" "}
                                        {Number(
                                          item.package_price || 0,
                                        ).toLocaleString("en-LK")}
                                      </p>
                                    </div>

                                    <div className="rounded-2xl bg-purple-50 p-3">
                                      <p className="text-[10px] uppercase font-black text-purple-600">
                                        Discount
                                      </p>
                                      <p className="text-sm font-black text-purple-700">
                                        {Number(item.discount_rate || 0) > 0
                                          ? item.discount_type === "percentage"
                                            ? `${item.discount_rate}%`
                                            : `Rs. ${Number(item.discount_rate || 0).toLocaleString("en-LK")}`
                                          : "No discount"}
                                      </p>
                                    </div>

                                    <div className="rounded-2xl bg-cyan-50 p-3">
                                      <p className="text-[10px] uppercase font-black text-cyan-600">
                                        Transport
                                      </p>
                                      <p className="text-sm font-black text-cyan-700">
                                        Rs.{" "}
                                        {Number(
                                          item.transport_cost || 0,
                                        ).toLocaleString("en-LK")}
                                      </p>
                                    </div>

                                    <div className="rounded-2xl bg-fuchsia-50 p-3">
                                      <p className="text-[10px] uppercase font-black text-fuchsia-600">
                                        Agreed
                                      </p>
                                      <p className="text-sm font-black text-fuchsia-900">
                                        Rs.{" "}
                                        {Number(
                                          item.agreed_price || 0,
                                        ).toLocaleString("en-LK")}
                                      </p>
                                    </div>

                                    <div className="rounded-2xl bg-emerald-50 p-3">
                                      <p className="text-[10px] uppercase font-black text-emerald-600">
                                        Paid
                                      </p>
                                      <p className="text-sm font-black text-emerald-700">
                                        Rs.{" "}
                                        {Number(
                                          item.paid_amount || 0,
                                        ).toLocaleString("en-LK")}
                                      </p>
                                    </div>

                                    <div className="rounded-2xl bg-rose-50 p-3">
                                      <p className="text-[10px] uppercase font-black text-rose-600">
                                        Pending
                                      </p>
                                      <p className="text-sm font-black text-rose-700">
                                        Rs.{" "}
                                        {Number(
                                          item.pending_payment || 0,
                                        ).toLocaleString("en-LK")}
                                      </p>
                                    </div>
                                  </div>

                                  {Number(item.advance_paid || 0) > 0 && (
                                    <div className="rounded-2xl bg-amber-50 border border-amber-100 p-3">
                                      <p className="text-xs font-black text-amber-700">
                                        Booking Advance: Rs.{" "}
                                        {Number(
                                          item.advance_paid || 0,
                                        ).toLocaleString("en-LK")}
                                      </p>
                                      <p className="text-[10px] font-semibold text-gray-400 mt-1">
                                        {item.advance_paid_date ||
                                          "No advance date"}
                                      </p>
                                    </div>
                                  )}

                                  {item.remarks && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedRemark(item.remarks);
                                      }}
                                      className="w-full text-left rounded-2xl bg-white/70 border border-gray-100 p-3 text-xs font-semibold text-gray-600"
                                    >
                                      📝 Tap to view remarks
                                    </button>
                                  )}

                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {activeTab === "trash" ? (
                                      <>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleRecoverRecord(item);
                                          }}
                                          className="rounded-2xl bg-emerald-50 text-emerald-700 p-3 text-xs font-black border border-emerald-100"
                                        >
                                          Restore
                                        </button>

                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            initiateDelete(item, "permanent");
                                          }}
                                          className="rounded-2xl bg-red-50 text-red-600 p-3 text-xs font-black border border-red-100"
                                        >
                                          Wipe
                                        </button>
                                      </>
                                    ) : (
                                      <>
                                        {canSendPaymentReminder(item) && (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              openWhatsAppReminderModal(item);
                                            }}
                                            className="rounded-2xl bg-emerald-50 text-emerald-700 p-3 text-xs font-black border border-emerald-100 inline-flex items-center justify-center gap-2"
                                          >
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              viewBox="0 0 24 24"
                                              fill="currentColor"
                                              className="w-4 h-4"
                                            >
                                              <path d="M12.04 2C6.52 2 2.04 6.48 2.04 12c0 1.76.46 3.48 1.34 5L2 22l5.14-1.35A9.94 9.94 0 0012.04 22C17.56 22 22 17.52 22 12S17.56 2 12.04 2zm0 18.18c-1.52 0-3-.41-4.29-1.18l-.31-.18-3.05.8.81-2.97-.2-.31A8.14 8.14 0 013.86 12c0-4.51 3.67-8.18 8.18-8.18 4.5 0 8.14 3.67 8.14 8.18s-3.64 8.18-8.14 8.18zm4.49-6.12c-.25-.12-1.46-.72-1.68-.8-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.96-.14.17-.29.19-.54.07-.24-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.45-1.35-1.69-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.47c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.16 1.73 2.65 4.2 3.71.59.25 1.04.4 1.4.52.59.19 1.13.16 1.55.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.08.14-1.18-.06-.1-.22-.16-.47-.28z" />
                                            </svg>
                                            WhatsApp
                                          </button>
                                        )}
                                        {canGenerateInvoice(item) && (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              openInvoiceModal(item);
                                            }}
                                            className="rounded-2xl bg-emerald-50 text-emerald-700 p-3 text-xs font-black border border-emerald-100"
                                          >
                                            Invoice
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            openEditModal(item);
                                          }}
                                          className="rounded-2xl bg-fuchsia-50 text-fuchsia-700 p-3 text-xs font-black border border-fuchsia-100"
                                        >
                                          Edit
                                        </button>

                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            initiateDelete(item, "soft");
                                          }}
                                          className="rounded-2xl bg-red-50 text-red-600 p-3 text-xs font-black border border-red-100"
                                        >
                                          Delete
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </main>

                {isMobileFilterOpen && (
                  <div className="md:hidden fixed inset-0 z-[9998] bg-black/40 backdrop-blur-sm flex items-end">
                    <div className="w-full bg-white rounded-t-[2rem] p-5 shadow-2xl max-h-[82vh] overflow-y-auto">
                      <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-5" />

                      <div className="flex items-center justify-between mb-5">
                        <h3 className="text-lg font-bold text-gray-900">
                          Filters
                        </h3>

                        <button
                          type="button"
                          onClick={() => setIsMobileFilterOpen(false)}
                          className="text-gray-400 font-bold text-xl"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                            Date From
                          </label>
                          <input
                            type="date"
                            value={filters.weddingDateFrom}
                            onChange={(e) =>
                              setFilters({
                                ...filters,
                                weddingDateFrom: e.target.value,
                              })
                            }
                            className="w-full p-3 rounded-2xl bg-gray-50 border border-gray-100 text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                            Date To
                          </label>
                          <input
                            type="date"
                            value={filters.weddingDateTo}
                            onChange={(e) =>
                              setFilters({
                                ...filters,
                                weddingDateTo: e.target.value,
                              })
                            }
                            className="w-full p-3 rounded-2xl bg-gray-50 border border-gray-100 text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                            Month
                          </label>
                          <input
                            type="month"
                            value={filters.weddingMonth}
                            onChange={(e) =>
                              setFilters({
                                ...filters,
                                weddingMonth: e.target.value,
                              })
                            }
                            className="w-full p-3 rounded-2xl bg-gray-50 border border-gray-100 text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                            Service Types
                          </label>

                          <div className="flex flex-wrap gap-2">
                            {SERVICE_TYPE_OPTIONS.map((service) => (
                              <label
                                key={service}
                                className={`px-3 py-2 rounded-2xl text-xs font-bold border cursor-pointer ${
                                  filters.serviceType?.includes(service)
                                    ? "bg-emerald-600 text-white border-emerald-600"
                                    : "bg-gray-50 text-gray-600 border-gray-100"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  className="hidden"
                                  checked={filters.serviceType?.includes(
                                    service,
                                  )}
                                  onChange={(e) => {
                                    const current = filters.serviceType || [];

                                    setFilters({
                                      ...filters,
                                      serviceType: e.target.checked
                                        ? [...current, service]
                                        : current.filter((s) => s !== service),
                                    });
                                  }}
                                />
                                {service}
                              </label>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                            Wedding Type
                          </label>
                          <select
                            value={filters.weddingType}
                            onChange={(e) =>
                              setFilters({
                                ...filters,
                                weddingType: e.target.value,
                              })
                            }
                            className="w-full p-3 rounded-2xl bg-gray-50 border border-gray-100 text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                          >
                            <option value="">All Wedding Types</option>
                            <option value="One day">One day</option>
                            <option value="Two days">Two days</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                            Status
                          </label>
                          <select
                            value={filters.status}
                            onChange={(e) =>
                              setFilters({
                                ...filters,
                                status: e.target.value,
                              })
                            }
                            className="w-full p-3 rounded-2xl bg-gray-50 border border-gray-100 text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                          >
                            <option value="">All Status</option>
                            <option value="Inquiry">Inquiry</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-6">
                        <button
                          type="button"
                          onClick={clearSearchAndFilters}
                          className="p-3 rounded-2xl border border-gray-300 text-gray-700 font-bold"
                        >
                          Reset
                        </button>

                        <button
                          type="button"
                          onClick={() => setIsMobileFilterOpen(false)}
                          className="p-3 rounded-2xl bg-fuchsia-200 text-black font-bold"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {activePage === "customers" && (
              <div className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-black text-fuchsia-950">
                      👰 Customers
                    </h1>
                    <p className="text-sm text-fuchsia-900/70 mt-1 font-semibold">
                      All wedding customers from inquiries, confirmed and
                      completed records
                    </p>
                  </div>

                  <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-2xl px-4 py-2 shadow text-sm font-black text-fuchsia-700">
                    Total Customers: {filteredCustomers.length}
                  </div>
                </div>
                <div className="mb-4 bg-white/70 backdrop-blur-xl border border-white/40 rounded-2xl p-3 shadow">
                  <input
                    type="text"
                    placeholder="Search by couple name..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="w-full p-3 rounded-xl border border-fuchsia-100 outline-none focus:ring-2 focus:ring-fuchsia-300 text-sm font-semibold"
                  />
                </div>

                <div className="hidden md:block bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/40 overflow-hidden">
                  {filteredCustomers.length === 0 ? (
                    <div className="p-12 text-center">
                      <div className="text-4xl mb-3">👰</div>
                      <p className="text-gray-400 text-sm font-bold">
                        No customers found yet.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-max">
                        <thead>
                          <tr className="bg-fuchsia-50 text-fuchsia-900 uppercase text-xs md:text-[15px] font-black border-b border-gray-200">
                            <th className="p-4 text-center w-12">#</th>
                            <th className="p-4">Couple Name</th>
                            <th className="p-4">Wedding Date</th>
                            <th className="p-4">Contact Number</th>
                            <th className="p-4">Service Type</th>
                            <th className="p-4 text-center">Status</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 bg-white md:text-sm">
                          {filteredCustomers.map((item, index) => {
                            const countryInfo = getCountryDisplay(item.country);

                            return (
                              <tr
                                key={item.id}
                                className="hover:bg-fuchsia-50/40 transition"
                              >
                                <td className="p-4 text-center font-medium text-gray-400">
                                  {index + 1}
                                </td>

                                <td className="p-4 font-bold text-gray-900">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className="emoji-flag text-base select-none"
                                      title={countryInfo.name}
                                    >
                                      {countryInfo.flag}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openCustomerInDashboard(item)
                                      }
                                      className="font-black text-fuchsia-700 hover:text-fuchsia-900 hover:underline transition"
                                    >
                                      {item.couple_name}
                                    </button>
                                  </div>
                                </td>

                                <td className="p-4 text-gray-700 font-medium">
                                  {item.wedding_type === "Two days" ? (
                                    <div className="space-y-1">
                                      <div>
                                        <div className="flex items-center gap-2">
                                          <span className="text-[10px] font-black text-fuchsia-600">
                                            DAY 1
                                          </span>

                                          {item.function_time && (
                                            <span className="text-[9px] font-bold text-gray-400">
                                              {item.function_time}
                                            </span>
                                          )}
                                        </div>

                                        <div>{item.wedding_date || "—"}</div>
                                      </div>

                                      <div>
                                        <div className="flex items-center gap-2">
                                          <span className="text-[10px] font-black text-purple-600">
                                            DAY 2
                                          </span>

                                          {item.function_time_2 && (
                                            <span className="text-[9px] font-bold text-gray-400">
                                              {item.function_time_2}
                                            </span>
                                          )}
                                        </div>

                                        <div>{item.wedding_date_2 || "—"}</div>
                                      </div>
                                    </div>
                                  ) : (
                                    <div>
                                      <div>{item.wedding_date || "—"}</div>

                                      {item.function_time && (
                                        <div className="text-[10px] font-semibold text-gray-400 mt-0.5">
                                          {item.function_time}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </td>

                                <td className="p-4 font-mono text-gray-700">
                                  {item.contact_no || "—"}
                                </td>

                                <td className="p-4">
                                  <span className="px-2 py-0.5 bg-gray-100 text-gray-800 rounded font-medium">
                                    {item.wedding_type === "Two days" ? (
                                      <div className="space-y-2">
                                        <div className="rounded-lg border border-fuchsia-100 bg-fuchsia-50 px-2 py-1">
                                          <div className="text-[10px] font-black text-fuchsia-600">
                                            DAY 1
                                          </div>

                                          <div className="text-xs font-semibold">
                                            {item.service_type || "—"}
                                          </div>
                                        </div>

                                        <div className="rounded-lg border border-purple-100 bg-purple-50 px-2 py-1">
                                          <div className="text-[10px] font-black text-purple-700">
                                            DAY 2
                                          </div>

                                          <div className="text-xs font-semibold">
                                            {item.service_type_2 || "—"}
                                          </div>
                                        </div>
                                      </div>
                                    ) : (
                                      item.service_type || "—"
                                    )}
                                  </span>
                                </td>

                                <td className="p-4 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    {/* Existing status button */}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openCustomerStatusPopup(item)
                                      }
                                      className={`px-3 py-1.5 rounded-xl text-xs font-black border shadow-sm hover:scale-105 active:scale-95 transition ${
                                        item.status === "Completed"
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : item.status === "Confirmed"
                                            ? "bg-amber-50 text-amber-700 border-amber-200"
                                            : "bg-blue-50 text-blue-700 border-blue-200"
                                      }`}
                                    >
                                      {item.status}
                                    </button>

                                    {/* Generate booking message */}
                                    {item.status === "Confirmed" && (
                                      <button
                                        type="button"
                                        title="Generate Booking Message"
                                        onClick={() =>
                                          setBookingMessagePopup({
                                            show: true,
                                            customerName: item.couple_name,
                                            message:
                                              generateCustomerBookingMessage(
                                                item,
                                              ),
                                          })
                                        }
                                        className="px-3 py-1.5 rounded-xl text-xs font-black bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200 shadow-sm hover:bg-fuchsia-100 hover:scale-105 active:scale-95 transition whitespace-nowrap"
                                      >
                                        💌 Generate Message
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                <div className="md:hidden space-y-4">
                  {filteredCustomers.length === 0 ? (
                    <div className="bg-white/85 rounded-3xl p-6 text-center border border-white/50 shadow">
                      <p className="text-sm font-bold text-gray-500">
                        No customers found yet.
                      </p>
                    </div>
                  ) : (
                    filteredCustomers.map((item) => {
                      const countryInfo = getCountryDisplay(item.country);

                      return (
                        <div
                          key={item.id}
                          className="bg-white/90 backdrop-blur-xl rounded-3xl border border-white/50 shadow-lg p-4 space-y-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <button
                                type="button"
                                onClick={() => openCustomerInDashboard(item)}
                                className="text-left text-base font-black text-fuchsia-800 hover:underline"
                              >
                                {countryInfo.flag} {item.couple_name}
                              </button>

                              <p className="text-xs font-semibold text-gray-500 mt-1">
                                📅{" "}
                                {item.wedding_date || "Wedding date not added"}
                              </p>

                              <p className="text-xs font-semibold text-gray-500">
                                📞 {item.contact_no || "Contact not added"}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => openCustomerStatusPopup(item)}
                              className={`px-3 py-1 rounded-full text-[10px] font-black border shadow-sm active:scale-95 transition ${
                                item.status === "Completed"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : item.status === "Confirmed"
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-blue-50 text-blue-700 border-blue-200"
                              }`}
                            >
                              {item.status}
                            </button>
                          </div>

                          <div className="rounded-2xl bg-gray-50 p-3">
                            <p className="text-[10px] uppercase font-black text-gray-400">
                              Service Type
                            </p>
                            <p className="text-sm font-bold text-gray-800">
                              {item.service_type || "—"}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => openCustomerInDashboard(item)}
                              className="rounded-2xl bg-fuchsia-50 text-fuchsia-700 p-3 text-xs font-black border border-fuchsia-100 active:scale-95 transition"
                            >
                              View Record
                            </button>

                            <button
                              type="button"
                              onClick={() => openCustomerStatusPopup(item)}
                              className="rounded-2xl bg-emerald-50 text-emerald-700 p-3 text-xs font-black border border-emerald-100 active:scale-95 transition"
                            >
                              View Status
                            </button>

                            {item.status === "Confirmed" && (
                              <button
                                type="button"
                                onClick={() =>
                                  setBookingMessagePopup({
                                    show: true,
                                    customerName: item.couple_name,
                                    message:
                                      generateCustomerBookingMessage(item),
                                  })
                                }
                                className="col-span-2 rounded-2xl bg-fuchsia-600 text-white p-3 text-xs font-black border border-fuchsia-600 shadow-sm active:scale-95 transition"
                              >
                                💌 Generate Message
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {activePage === "vendors" && (
              <div className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-black text-fuchsia-950">
                      🤝 Vendors
                    </h1>
                    <p className="text-sm text-fuchsia-900/70 mt-1 font-semibold">
                      Manage wedding vendors and service providers
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:flex gap-2 w-full md:w-auto">
                    <button
                      onClick={() => openVendorModal()}
                      className="bg-white text-fuchsia-500 border border-fuchsia-200 font-semibold px-4 py-2 rounded-xl shadow hover:bg-fuchsia-50 transition text-sm"
                    >
                      + Add Vendor
                    </button>

                    <button
                      onClick={() => openCommissionModal()}
                      className="bg-emerald-600 text-white font-semibold px-4 py-2 rounded-xl shadow hover:bg-emerald-700 transition text-sm"
                    >
                      + Add Commission
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mb-5">
                  <div className="bg-fuchsia-50/80 border border-fuchsia-100 rounded-3xl p-5 shadow">
                    <p className="text-xs font-black uppercase text-fuchsia-700">
                      Total Vendor Business
                    </p>
                    <h2 className="text-2xl font-black text-fuchsia-700 mt-2">
                      LKR{" "}
                      {vendorCommissions
                        .reduce(
                          (sum, v) => sum + Number(v.vendor_package_price || 0),
                          0,
                        )
                        .toLocaleString("en-LK")}
                    </h2>
                  </div>

                  <div className="bg-emerald-50/80 border border-emerald-100 rounded-3xl p-5 shadow">
                    <p className="text-xs font-black uppercase text-emerald-700">
                      Total Commission
                    </p>
                    <h2 className="text-2xl font-black text-emerald-700 mt-2">
                      LKR{" "}
                      {vendorCommissions
                        .reduce(
                          (sum, v) => sum + Number(v.commission_amount || 0),
                          0,
                        )
                        .toLocaleString("en-LK")}
                    </h2>
                  </div>

                  <div className="bg-blue-50/80 border border-blue-100 rounded-3xl p-5 shadow">
                    <p className="text-xs font-black uppercase text-blue-700">
                      Vendor Records
                    </p>
                    <h2 className="text-2xl font-black text-blue-700 mt-2">
                      {vendors.length}
                    </h2>
                  </div>
                </div>

                <div className="mb-5 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/50 shadow-lg p-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setVendorSection("vendors")}
                      className={`min-h-[48px] px-3 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all duration-200 ${
                        vendorSection === "vendors"
                          ? "bg-fuchsia-600 text-white shadow-md"
                          : "text-gray-500 hover:bg-fuchsia-50 hover:text-fuchsia-700"
                      }`}
                    >
                      <span className="block sm:inline">🤝</span> Vendors List
                      <span
                        className={`ml-1.5 px-2 py-0.5 rounded-full text-[10px] ${
                          vendorSection === "vendors"
                            ? "bg-white/20 text-white"
                            : "bg-fuchsia-100 text-fuchsia-700"
                        }`}
                      >
                        {vendors.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setVendorSection("commissions")}
                      className={`min-h-[48px] px-3 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all duration-200 ${
                        vendorSection === "commissions"
                          ? "bg-emerald-600 text-white shadow-md"
                          : "text-gray-500 hover:bg-emerald-50 hover:text-emerald-700"
                      }`}
                    >
                      <span className="block sm:inline">💰</span> Commissions
                      <span
                        className={`ml-1.5 px-2 py-0.5 rounded-full text-[10px] ${
                          vendorSection === "commissions"
                            ? "bg-white/20 text-white"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {vendorCommissions.length}
                      </span>
                    </button>
                  </div>
                </div>

                {vendorSection === "vendors" && (
                  <>
                    <div className="mb-4 bg-white/70 backdrop-blur-xl border border-white/40 rounded-2xl p-3 shadow">
                      <input
                        type="text"
                        placeholder="Search by name, service or contact number..."
                        value={vendorSearch}
                        onChange={(e) => setVendorSearch(e.target.value)}
                        className="w-full p-3 rounded-xl border border-fuchsia-100 outline-none focus:ring-2 focus:ring-fuchsia-300 text-sm font-semibold"
                      />
                    </div>

                    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/40 overflow-hidden">
                      {vendorLoading ? (
                        <div className="p-12 flex flex-col items-center justify-center gap-4">
                          <div className="w-14 h-14 border-4 border-fuchsia-100 border-t-fuchsia-400 rounded-full animate-spin" />
                          <p className="text-sm font-bold text-gray-500">
                            Loading Vendors...
                          </p>
                        </div>
                      ) : filteredVendors.length === 0 ? (
                        <div className="p-12 text-center">
                          <div className="text-4xl mb-3">🤝</div>
                          <p className="text-gray-400 text-sm font-bold">
                            No vendors added yet.
                          </p>
                        </div>
                      ) : (
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full text-left border-collapse min-w-max">
                            <thead>
                              <tr className="bg-fuchsia-50 text-fuchsia-900 uppercase text-xs md:text-[15px] font-black border-b border-gray-200">
                                <th className="p-4">Name</th>
                                <th className="p-4">Service</th>
                                <th className="p-4">Contact Number</th>
                                <th className="p-4">Location</th>
                                <th className="p-4">Remarks</th>
                                <th className="p-4 text-center">Actions</th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100 bg-white md:text-sm">
                              {filteredVendors.map((vendor) => (
                                <tr
                                  key={vendor.id}
                                  className="hover:bg-fuchsia-50/40 transition"
                                >
                                  <td className="p-4 font-bold text-gray-900">
                                    🧾 {vendor.name}
                                  </td>
                                  <td className="p-4 text-gray-700 font-medium">
                                    {vendor.service || "—"}
                                  </td>

                                  <td className="p-4 font-mono text-gray-700">
                                    {vendor.contact_number || "—"}
                                  </td>
                                  <td className="p-4 text-gray-700">
                                    {vendor.location || "—"}
                                  </td>
                                  <td className="p-4 text-gray-500 max-w-xs truncate">
                                    {vendor.remarks ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setSelectedRemark(vendor.remarks)
                                        }
                                        className="max-w-[220px] truncate text-left hover:text-fuchsia-600 hover:underline transition"
                                        title="Click to view full remarks"
                                      >
                                        {vendor.remarks}
                                      </button>
                                    ) : (
                                      "—"
                                    )}
                                  </td>
                                  <td className="p-4 text-center">
                                    <div className="flex items-center justify-center gap-3">
                                      <button
                                        onClick={() => openVendorModal(vendor)}
                                        className="text-fuchsia-600 font-bold hover:underline"
                                      >
                                        Edit
                                      </button>

                                      <button
                                        onClick={() => deleteVendor(vendor)}
                                        className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition"
                                        title="Delete Vendor"
                                      >
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          fill="none"
                                          viewBox="0 0 24 24"
                                          strokeWidth={2}
                                          stroke="currentColor"
                                          className="w-4 h-4"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                          />
                                        </svg>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                      <div className="md:hidden space-y-4 p-4 bg-gray-50">
                        {filteredVendors.map((vendor) => (
                          <div
                            key={vendor.id}
                            className="bg-white rounded-3xl shadow-md border border-gray-100 p-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="font-black text-gray-900">
                                  🧾 {vendor.name}
                                </h3>
                                <p className="text-xs text-gray-500 font-bold mt-1">
                                  {vendor.service || "No service"}
                                </p>
                              </div>

                              <div className="flex gap-2">
                                <button
                                  onClick={() => openVendorModal(vendor)}
                                  className="px-3 py-1.5 rounded-xl bg-fuchsia-50 text-fuchsia-700 text-xs font-black"
                                >
                                  Edit
                                </button>

                                <button
                                  onClick={() => deleteVendor(vendor)}
                                  className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-black"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 mt-4">
                              <div className="rounded-2xl bg-gray-50 p-3">
                                <p className="text-[10px] uppercase font-black text-gray-400">
                                  Contact
                                </p>
                                <p className="text-sm font-bold text-gray-800">
                                  {vendor.contact_number || "—"}
                                </p>
                              </div>

                              <div className="rounded-2xl bg-gray-50 p-3">
                                <p className="text-[10px] uppercase font-black text-gray-400">
                                  Location
                                </p>
                                <p className="text-sm font-bold text-gray-800">
                                  {vendor.location || "—"}
                                </p>
                              </div>
                            </div>

                            {vendor.remarks && (
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedRemark(vendor.remarks)
                                }
                                className="mt-3 w-full text-left rounded-2xl bg-fuchsia-50/70 p-3 text-xs font-semibold text-gray-600"
                              >
                                {vendor.remarks}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {vendorSection === "commissions" && (
                  <>
                    <div className="mt-6 bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/40 overflow-hidden">
                      <div className="p-4 border-b bg-emerald-50/70">
                        <h2 className="text-lg font-black text-emerald-800">
                          💰 Vendor Commission Records
                        </h2>
                      </div>

                      {vendorCommissions.length === 0 ? (
                        <div className="p-8 text-center text-gray-400 font-bold">
                          No commission records added yet.
                        </div>
                      ) : (
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full text-left border-collapse min-w-max">
                            <thead>
                              <tr className="bg-emerald-50 text-emerald-900 uppercase text-xs md:text-[14px] font-black border-b border-gray-200">
                                <th className="p-4">Vendor</th>
                                <th className="p-4">Customer</th>
                                <th className="p-4">Service</th>
                                <th className="p-4 text-right">
                                  Vendor Package
                                </th>
                                <th className="p-4 text-right">Commission</th>
                                <th className="p-4">Remarks</th>
                                <th className="p-4 text-center">Actions</th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100 bg-white md:text-sm">
                              {vendorCommissions.map((commission) => (
                                <tr
                                  key={commission.id}
                                  className="hover:bg-emerald-50/40 transition"
                                >
                                  <td className="p-4 font-bold text-gray-900">
                                    🤝 {commission.vendor_name}
                                  </td>

                                  <td className="p-4 text-gray-700 font-bold">
                                    {commission.customer_name || "—"}
                                  </td>

                                  <td className="p-4 text-gray-700">
                                    {commission.service || "—"}
                                  </td>

                                  <td className="p-4 text-right font-mono font-black">
                                    Rs.{" "}
                                    {Number(
                                      commission.vendor_package_price || 0,
                                    ).toLocaleString("en-LK")}
                                  </td>

                                  <td className="p-4 text-right">
                                    <div className="inline-flex flex-col bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-100">
                                      <span className="font-mono font-black text-emerald-700">
                                        Rs.{" "}
                                        {Number(
                                          commission.commission_amount || 0,
                                        ).toLocaleString("en-LK")}
                                      </span>
                                      <span className="text-[10px] text-gray-500 font-bold mt-1">
                                        {commission.commission_type === "fixed"
                                          ? `LKR ${Number(
                                              commission.commission_value || 0,
                                            ).toLocaleString("en-LK")}`
                                          : `${commission.commission_value || 0}%`}
                                      </span>
                                    </div>
                                  </td>

                                  <td className="p-4 text-gray-500 max-w-xs truncate">
                                    {commission.remarks || "—"}
                                  </td>

                                  <td className="p-4 text-center">
                                    <div className="flex items-center justify-center gap-3">
                                      <button
                                        onClick={() =>
                                          openCommissionModal(commission)
                                        }
                                        className="text-emerald-600 font-bold hover:underline"
                                      >
                                        Edit
                                      </button>

                                      <button
                                        onClick={() =>
                                          deleteVendorCommission(commission)
                                        }
                                        className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition"
                                        title="Delete Commission"
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                    <div className="md:hidden space-y-4 p-4 bg-gray-50">
                      {vendorCommissions.map((commission) => (
                        <div
                          key={commission.id}
                          className="bg-white rounded-3xl shadow-md border border-gray-100 p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-black text-gray-900">
                                🤝 {commission.vendor_name}
                              </h3>
                              <p className="text-xs text-gray-500 font-bold mt-1">
                                {commission.customer_name || "No customer"}
                              </p>
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() => openCommissionModal(commission)}
                                className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-black"
                              >
                                Edit
                              </button>

                              <button
                                onClick={() =>
                                  deleteVendorCommission(commission)
                                }
                                className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-black"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 mt-4">
                            <div className="rounded-2xl bg-gray-50 p-3">
                              <p className="text-[10px] uppercase font-black text-gray-400">
                                Package
                              </p>
                              <p className="text-sm font-black text-gray-800">
                                Rs.{" "}
                                {Number(
                                  commission.vendor_package_price || 0,
                                ).toLocaleString("en-LK")}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-emerald-50 p-3">
                              <p className="text-[10px] uppercase font-black text-emerald-600">
                                Commission
                              </p>
                              <p className="text-sm font-black text-emerald-700">
                                Rs.{" "}
                                {Number(
                                  commission.commission_amount || 0,
                                ).toLocaleString("en-LK")}
                              </p>
                              <p className="text-[10px] text-gray-500 font-bold mt-1">
                                {commission.commission_type === "fixed"
                                  ? `LKR ${Number(commission.commission_value || 0).toLocaleString("en-LK")}`
                                  : `${commission.commission_value || 0}%`}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 rounded-2xl bg-gray-50 p-3">
                            <p className="text-[10px] uppercase font-black text-gray-400">
                              Service
                            </p>
                            <p className="text-sm font-bold text-gray-800">
                              {commission.service || "—"}
                            </p>
                          </div>

                          {commission.remarks && (
                            <div className="mt-3 rounded-2xl bg-gray-50 p-3 text-xs font-semibold text-gray-600">
                              {commission.remarks}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {activePage === "payments" && (
              <div className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-black text-fuchsia-950">
                      💳 Payments
                    </h1>
                    <p className="text-sm text-fuchsia-900/70 mt-1 font-semibold">
                      View received, pending, partially paid and fully paid
                      wedding payments
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-5">
                  <div className="bg-fuchsia-50/80 border border-fuchsia-100 rounded-3xl p-5 shadow">
                    <p className="text-xs font-black uppercase text-fuchsia-700">
                      Total Business
                    </p>

                    <h2 className="text-2xl font-black text-fuchsia-700 mt-2">
                      LKR {totalBusiness.toLocaleString("en-LK")}
                    </h2>

                    <p className="text-xs text-gray-500 mt-1">
                      Received + pending payments
                    </p>
                  </div>
                  <div className="bg-emerald-50/80 border border-emerald-100 rounded-3xl p-5 shadow">
                    <p className="text-xs font-black uppercase text-emerald-700">
                      Total Received
                    </p>
                    <h2 className="text-2xl font-black text-emerald-700 mt-2">
                      LKR {totalReceived.toLocaleString("en-LK")}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      {paymentRecords.length} payment records
                    </p>
                  </div>

                  <div className="bg-orange-50/80 border border-orange-100 rounded-3xl p-5 shadow">
                    <p className="text-xs font-black uppercase text-orange-700">
                      Pending Payments
                    </p>
                    <h2 className="text-2xl font-black text-orange-700 mt-2">
                      LKR {totalPending.toLocaleString("en-LK")}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      {pendingPaymentRecords.length} pending
                    </p>
                  </div>

                  <div className="bg-blue-50/80 border border-blue-100 rounded-3xl p-5 shadow">
                    <p className="text-xs font-black uppercase text-blue-700">
                      Partially Paid
                    </p>
                    <h2 className="text-2xl font-black text-blue-700 mt-2">
                      {partiallyPaidRecords.length}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Advance received, balance pending
                    </p>
                  </div>

                  <div className="bg-fuchsia-50/80 border border-fuchsia-100 rounded-3xl p-5 shadow">
                    <p className="text-xs font-black uppercase text-fuchsia-700">
                      Fully Paid
                    </p>
                    <h2 className="text-2xl font-black text-fuchsia-700 mt-2">
                      {fullyPaidRecords.length}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Completed payments
                    </p>
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/40 p-4 mb-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Search by couple name, contact number or wedding date..."
                      value={paymentSearch}
                      onChange={(e) => setPaymentSearch(e.target.value)}
                      className="md:col-span-2 w-full p-3 rounded-xl border border-fuchsia-100 outline-none focus:ring-2 focus:ring-fuchsia-300 text-sm font-semibold"
                    />

                    <select
                      value={paymentStatusFilter}
                      onChange={(e) => setPaymentStatusFilter(e.target.value)}
                      className="w-full p-3 bg-white border border-fuchsia-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300 font-semibold"
                    >
                      <option value="">All Payment Status</option>
                      <option value="Fully Paid">Fully Paid</option>
                      <option value="Partially Paid">Partially Paid</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </div>

                <div className="hidden md:block bg-white/85 backdrop-blur-xl rounded-3xl shadow-xl border border-white/40 overflow-hidden">
                  {filteredPayments.length === 0 ? (
                    <div className="p-12 text-center">
                      <div className="text-4xl mb-3">💳</div>
                      <p className="text-gray-400 text-sm font-bold">
                        No payment records found.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-max">
                        <thead>
                          <tr className="bg-fuchsia-50 text-fuchsia-900 uppercase text-xs md:text-[15px] font-black border-b border-gray-200">
                            <th className="p-4">#</th>
                            <th className="p-4">Couple</th>
                            <th className="p-4">Wedding Date</th>
                            <th className="p-4 text-right">Package</th>
                            <th className="p-4 text-right">Transport</th>
                            <th className="p-4 text-right">Agreed</th>
                            <th className="p-4 text-right">Paid Details</th>
                            <th className="p-4 text-right">Total Paid</th>
                            <th className="p-4 text-right">Pending</th>
                            <th className="p-4 text-center">Payment Status</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 bg-white md:text-sm">
                          {filteredPayments.map((item, index) => {
                            const pending = Number(item.pending_payment || 0);

                            const paid = Number(item.paid_amount || 0);

                            const paymentStatus =
                              paid >= Number(item.agreed_price || 0) &&
                              Number(item.agreed_price || 0) > 0
                                ? "Fully Paid"
                                : paid > 0
                                  ? "Partially Paid"
                                  : "Pending";
                            const transactions = paymentTransactions.filter(
                              (p) => Number(p.inquiry_id) === Number(item.id),
                            );

                            return (
                              <tr
                                key={item.id}
                                className="hover:bg-fuchsia-50/40 transition"
                              >
                                <td className="p-4 text-gray-400 font-bold">
                                  {index + 1}
                                </td>

                                <td className="p-4">
                                  <p className="font-black text-gray-900">
                                    {item.couple_name}
                                  </p>
                                  <p className="text-xs text-gray-400 font-semibold">
                                    {item.contact_no || "No contact"}
                                  </p>
                                </td>

                                <td className="p-4 font-semibold text-gray-700">
                                  {item.wedding_date || "—"}
                                </td>

                                <td className="p-4 text-right font-mono font-bold">
                                  {Number(
                                    item.package_price || 0,
                                  ).toLocaleString("en-LK")}
                                </td>

                                <td className="p-4 text-right font-mono font-black">
                                  <span
                                    className={
                                      Number(item.transport_cost || 0) > 0
                                        ? "text-cyan-700"
                                        : "text-gray-300"
                                    }
                                  >
                                    Rs.{" "}
                                    {Number(
                                      item.transport_cost || 0,
                                    ).toLocaleString("en-LK")}
                                  </span>
                                </td>

                                <td className="p-4 text-right">
                                  <div className="font-mono font-black text-gray-900">
                                    Rs.{" "}
                                    {Number(
                                      item.agreed_price || 0,
                                    ).toLocaleString("en-LK")}
                                  </div>

                                  <div className="mt-2 space-y-1 text-[10px]">
                                    {Number(item.discount_rate || 0) > 0 ||
                                    getServiceDiscountLabels(item).length >
                                      0 ? (
                                      <div className="rounded-lg bg-purple-50 border border-purple-100 px-2 py-1 text-left space-y-1">
                                        {Number(item.discount_rate || 0) >
                                          0 && (
                                          <div className="font-black text-purple-700">
                                            Discount:{" "}
                                            {item.discount_type === "percentage"
                                              ? `${item.discount_rate}%`
                                              : `Rs. ${Number(item.discount_rate || 0).toLocaleString("en-LK")}`}
                                          </div>
                                        )}

                                        {getServiceDiscountLabels(item).map(
                                          (label) => (
                                            <div
                                              key={label}
                                              className="font-black text-purple-700"
                                            >
                                              {label}
                                            </div>
                                          ),
                                        )}

                                        <div className="text-gray-400 font-semibold">
                                          Package: Rs.{" "}
                                          {Number(
                                            item.package_price || 0,
                                          ).toLocaleString("en-LK")}
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="text-[10px] text-gray-300 font-semibold">
                                        No discount
                                      </div>
                                    )}
                                  </div>
                                </td>

                                <td className="p-4 text-right">
                                  <div className="font-mono font-black text-emerald-700 text-base">
                                    Rs.{" "}
                                    {Number(
                                      item.paid_amount || 0,
                                    ).toLocaleString("en-LK")}
                                  </div>

                                  <div className="mt-2 space-y-1 text-[10px]">
                                    {Number(item.advance_paid || 0) > 0 && (
                                      <div className="rounded-lg bg-amber-50 border border-amber-100 px-2 py-1 text-left">
                                        <div className="font-black text-amber-700">
                                          Booking Advance: Rs.{" "}
                                          {Number(
                                            item.advance_paid || 0,
                                          ).toLocaleString("en-LK")}
                                        </div>

                                        <div className="text-gray-400 font-semibold">
                                          {item.advance_paid_date || "No date"}
                                        </div>
                                      </div>
                                    )}

                                    {transactions.map((payment) => (
                                      <div
                                        key={payment.id}
                                        className="rounded-lg bg-emerald-50 border border-emerald-100 px-2 py-1 text-left"
                                      >
                                        <div className="font-black text-emerald-700">
                                          Partial Payment: Rs.{" "}
                                          {Number(
                                            payment.amount || 0,
                                          ).toLocaleString("en-LK")}
                                        </div>

                                        <div className="text-gray-400 font-semibold">
                                          {payment.payment_date || "No date"}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </td>

                                <td className="p-4 text-right">
                                  <div className="rounded-xl bg-emerald-50 border border-emerald-100 px-3 py-2 inline-block">
                                    <p className="font-mono font-black text-emerald-700">
                                      Rs.{" "}
                                      {Number(
                                        item.paid_amount || 0,
                                      ).toLocaleString("en-LK")}
                                    </p>

                                    {Number(item.paid_amount || 0) >=
                                      Number(item.agreed_price || 0) &&
                                      Number(item.agreed_price || 0) > 0 && (
                                        <p className="text-[10px] font-bold text-emerald-600 mt-1">
                                          ✓ Fully Paid
                                        </p>
                                      )}
                                  </div>
                                </td>

                                <td className="p-4 text-right font-mono font-bold text-red-600">
                                  {pending.toLocaleString("en-LK")}
                                </td>

                                <td className="p-4 text-center">
                                  <span
                                    className={`px-3 py-1 rounded-xl text-xs font-black border ${
                                      paymentStatus === "Fully Paid"
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                        : paymentStatus === "Partially Paid"
                                          ? "bg-orange-50 text-orange-700 border-orange-200"
                                          : "bg-red-50 text-red-700 border-red-200"
                                    }`}
                                  >
                                    {paymentStatus}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                <div className="md:hidden space-y-4">
                  {filteredPayments.length === 0 ? (
                    <div className="bg-white/85 rounded-3xl p-6 text-center border border-white/50 shadow">
                      <p className="text-sm font-bold text-gray-500">
                        No payment records found.
                      </p>
                    </div>
                  ) : (
                    filteredPayments.map((item) => {
                      const transactions = paymentTransactions.filter(
                        (p) => Number(p.inquiry_id) === Number(item.id),
                      );

                      const totalPaid = Number(item.paid_amount || 0);
                      const pending = Number(item.pending_payment || 0);

                      const paymentStatus =
                        totalPaid >= Number(item.agreed_price || 0) &&
                        Number(item.agreed_price || 0) > 0
                          ? "Fully Paid"
                          : totalPaid > 0
                            ? "Partially Paid"
                            : "Pending";

                      return (
                        <div
                          key={item.id}
                          className="bg-white/90 backdrop-blur-xl rounded-3xl border border-white/50 shadow-lg p-4 space-y-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-base font-black text-fuchsia-950">
                                {item.couple_name}
                              </h3>

                              <p className="text-xs font-semibold text-gray-500 mt-1">
                                📅{" "}
                                {item.wedding_date || "Wedding date not added"}
                              </p>

                              <p className="text-xs font-semibold text-gray-500">
                                📞 {item.contact_no || "Contact not added"}
                              </p>
                            </div>

                            <span
                              className={`px-3 py-1 rounded-full text-[10px] font-black ${
                                paymentStatus === "Fully Paid"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : paymentStatus === "Partially Paid"
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {paymentStatus}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-2xl bg-gray-50 p-3">
                              <p className="text-[10px] uppercase font-black text-gray-400">
                                Package
                              </p>
                              <p className="text-sm font-black text-gray-800">
                                Rs.{" "}
                                {Number(item.package_price || 0).toLocaleString(
                                  "en-LK",
                                )}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-cyan-50 p-3">
                              <p className="text-[10px] uppercase font-black text-cyan-600">
                                Transport
                              </p>
                              <p className="text-sm font-black text-cyan-700">
                                Rs.{" "}
                                {Number(
                                  item.transport_cost || 0,
                                ).toLocaleString("en-LK")}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-fuchsia-50 p-3">
                              <p className="text-[10px] uppercase font-black text-fuchsia-600">
                                Agreed
                              </p>
                              <p className="text-sm font-black text-fuchsia-900">
                                Rs.{" "}
                                {Number(item.agreed_price || 0).toLocaleString(
                                  "en-LK",
                                )}
                              </p>

                              <div className="mt-1 space-y-0.5">
                                {Number(item.discount_rate || 0) > 0 ||
                                getServiceDiscountLabels(item).length > 0 ? (
                                  <>
                                    {Number(item.discount_rate || 0) > 0 && (
                                      <p className="text-[10px] font-bold text-purple-600">
                                        Discount:{" "}
                                        {item.discount_type === "percentage"
                                          ? `${item.discount_rate}%`
                                          : `Rs. ${Number(item.discount_rate || 0).toLocaleString("en-LK")}`}
                                      </p>
                                    )}

                                    {getServiceDiscountLabels(item).map(
                                      (label) => (
                                        <p
                                          key={label}
                                          className="text-[10px] font-bold text-purple-600"
                                        >
                                          {label}
                                        </p>
                                      ),
                                    )}
                                  </>
                                ) : (
                                  <p className="text-[10px] font-bold text-gray-300">
                                    No discount
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="rounded-2xl bg-rose-50 p-3">
                              <p className="text-[10px] uppercase font-black text-rose-600">
                                Pending
                              </p>
                              <p className="text-sm font-black text-rose-700">
                                Rs. {pending.toLocaleString("en-LK")}
                              </p>
                            </div>
                          </div>

                          <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-3">
                            <div className="flex items-center justify-between">
                              <p className="text-[10px] uppercase font-black text-emerald-600">
                                Total Paid
                              </p>
                              <p className="text-base font-black text-emerald-700">
                                Rs. {totalPaid.toLocaleString("en-LK")}
                              </p>
                            </div>

                            <div className="mt-3 space-y-2">
                              {Number(item.advance_paid || 0) > 0 && (
                                <div className="rounded-xl bg-white/70 p-2">
                                  <p className="text-xs font-black text-amber-700">
                                    Booking Advance: Rs.{" "}
                                    {Number(
                                      item.advance_paid || 0,
                                    ).toLocaleString("en-LK")}
                                  </p>
                                  <p className="text-[10px] text-gray-400 font-semibold">
                                    {item.advance_paid_date || "No date"}
                                  </p>
                                </div>
                              )}

                              {transactions.map((payment) => (
                                <div
                                  key={payment.id}
                                  className="rounded-xl bg-white/70 p-2"
                                >
                                  <p className="text-xs font-black text-emerald-700">
                                    Partial Payment: Rs.{" "}
                                    {Number(payment.amount || 0).toLocaleString(
                                      "en-LK",
                                    )}
                                  </p>
                                  <p className="text-[10px] text-gray-400 font-semibold">
                                    {payment.payment_date || "No date"}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {activePage === "packages" && <PackagesManager />}
            {activePage === "priceGuide" && (
              <PriceGuideManager
                startAppLoading={startAppLoading}
                stopAppLoading={stopAppLoading}
              />
            )}

            {/* WEDDING AGENDA MANAGER */}
            {activePage === "weddingAgenda" && (
              <WeddingAgendaManager
                weddings={masterControlWeddings}
                notify={triggerNotification}
              />
            )}

            {/* VENDOR CONTACT SHEETS */}
            {activePage === "vendorContactSheets" && (
              <div className="p-4 md:p-6 space-y-6">
                {/* PAGE HEADER */}
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white/60 shadow-lg p-5 md:p-7">
                  <h2 className="text-xl md:text-2xl font-black text-fuchsia-950">
                    📇 Vendor Contact Sheets
                  </h2>

                  <p className="text-xs md:text-sm text-gray-500 font-medium mt-2">
                    Generate editable vendor and family contact sheets for each
                    wedding.
                  </p>
                </div>

                {/* WEDDING SELECTION */}
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 shadow-xl p-4 md:p-5 mb-5">
                  <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-2">
                    Select Wedding
                  </label>

                  <div className="relative">
                    <div className="relative">
                      <input
                        type="text"
                        value={
                          vendorContactWeddingDropdownOpen
                            ? vendorContactWeddingSearch
                            : selectedVendorContactWedding
                              ? `${selectedVendorContactWedding.couple_name} — ${selectedVendorContactWedding.wedding_date || "No wedding date"}`
                              : ""
                        }
                        placeholder="Search wedding by couple name or date..."
                        onFocus={() => {
                          setVendorContactWeddingSearch("");
                          setVendorContactWeddingDropdownOpen(true);
                        }}
                        onChange={(e) => {
                          setVendorContactWeddingSearch(e.target.value);
                          setVendorContactWeddingDropdownOpen(true);
                        }}
                        onBlur={() => {
                          setTimeout(
                            () => setVendorContactWeddingDropdownOpen(false),
                            150,
                          );
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            setVendorContactWeddingDropdownOpen(false);
                            e.currentTarget.blur();
                          }
                        }}
                        className="w-full p-3.5 pr-12 rounded-2xl border border-fuchsia-100 bg-white text-sm font-bold text-gray-800 outline-none focus:ring-2 focus:ring-fuchsia-300"
                      />

                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                        🔍
                      </span>
                    </div>

                    {vendorContactWeddingDropdownOpen && (
                      <div className="relative z-10 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-fuchsia-100 bg-white shadow-lg">
                        {filteredVendorContactWeddings.length > 0 ? (
                          filteredVendorContactWeddings.map((wedding) => (
                            <button
                              key={wedding.id}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setVendorContactWeddingId(String(wedding.id));
                                setVendorContactWeddingDropdownOpen(false);
                                setVendorContactWeddingSearch("");
                              }}
                              className={`w-full text-left px-4 py-3 text-sm font-semibold border-b border-gray-50 transition hover:bg-fuchsia-50 ${
                                String(vendorContactWeddingId) ===
                                String(wedding.id)
                                  ? "bg-fuchsia-100 text-fuchsia-950"
                                  : "text-gray-700"
                              }`}
                            >
                              {wedding.couple_name} —{" "}
                              {wedding.wedding_date || "No wedding date"}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-5 text-center text-sm text-gray-400">
                            No matching weddings found
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* SELECTED WEDDING DETAILS */}
                {selectedVendorContactWedding ? (
                  <>
                    {/* COUPLE SUMMARY */}
                    <div className="bg-gradient-to-br from-fuchsia-950 to-fuchsia-700 rounded-3xl shadow-lg p-5 md:p-7 text-white">
                      <p className="text-[10px] font-black uppercase tracking-widest text-fuchsia-200">
                        Selected Wedding
                      </p>

                      <h3 className="text-2xl md:text-3xl font-black mt-2">
                        {selectedVendorContactWedding.couple_name}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                        {/* DAY 1 DETAILS */}
                        <div className="bg-white/10 border border-white/20 rounded-2xl p-4">
                          {selectedVendorContactWedding.wedding_date_2 && (
                            <p className="text-[10px] font-black uppercase tracking-widest text-fuchsia-200 mb-3">
                              Day 1
                            </p>
                          )}

                          <p className="text-xs text-fuchsia-200 font-semibold">
                            Wedding Date
                          </p>

                          <p className="text-sm font-bold mt-1">
                            📅{" "}
                            {selectedVendorContactWedding.wedding_date
                              ? moment(
                                  selectedVendorContactWedding.wedding_date,
                                ).format("DD MMMM YYYY")
                              : "Not specified"}
                          </p>

                          <p className="text-xs text-fuchsia-200 font-semibold mt-4">
                            Hotel / Venue
                          </p>

                          <p className="text-sm font-bold mt-1">
                            🏨{" "}
                            {selectedVendorContactWedding.hotel ||
                              "Not specified"}
                          </p>
                        </div>

                        {/* DAY 2 DETAILS */}
                        {selectedVendorContactWedding.wedding_date_2 && (
                          <div className="bg-white/10 border border-white/20 rounded-2xl p-4">
                            <p className="text-[10px] font-black uppercase tracking-widest text-fuchsia-200 mb-3">
                              Day 2
                            </p>

                            <p className="text-xs text-fuchsia-200 font-semibold">
                              Wedding Date
                            </p>

                            <p className="text-sm font-bold mt-1">
                              📅{" "}
                              {moment(
                                selectedVendorContactWedding.wedding_date_2,
                              ).format("DD MMMM YYYY")}
                            </p>

                            <p className="text-xs text-fuchsia-200 font-semibold mt-4">
                              Hotel / Venue
                            </p>

                            <p className="text-sm font-bold mt-1">
                              🏨{" "}
                              {selectedVendorContactWedding.hotel_2 ||
                                "Not specified"}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* EXCEL TEMPLATE DOWNLOAD */}
                    <div className="bg-white/90 rounded-3xl border border-white/60 shadow-lg p-5 md:p-7 space-y-5">
                      <div>
                        <h3 className="text-lg font-black text-fuchsia-950">
                          Vendor Contact Template
                        </h3>

                        <p className="text-xs text-gray-500 font-medium mt-1">
                          Download the empty Excel sheet and send it to the
                          couple to complete their contact details.
                        </p>
                      </div>

                      {/* TEMPLATE SUMMARY */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        <div className="bg-fuchsia-50 rounded-2xl border border-fuchsia-100 p-4">
                          <p className="text-[10px] font-bold uppercase text-fuchsia-700">
                            Vendor Categories
                          </p>
                          <p className="text-2xl font-black text-fuchsia-950 mt-1">
                            24
                          </p>
                        </div>

                        <div className="bg-blue-50 rounded-2xl border border-blue-100 p-4">
                          <p className="text-[10px] font-bold uppercase text-blue-700">
                            Family Contacts
                          </p>
                          <p className="text-2xl font-black text-blue-950 mt-1">
                            5
                          </p>
                        </div>

                        <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-4 col-span-2 md:col-span-1">
                          <p className="text-[10px] font-bold uppercase text-emerald-700">
                            File Format
                          </p>
                          <p className="text-2xl font-black text-emerald-950 mt-1">
                            .xlsx
                          </p>
                        </div>
                      </div>

                      {/* FILE INFORMATION */}
                      <div className="flex items-center gap-4 bg-gray-50 rounded-2xl border border-gray-100 p-4">
                        <div className="w-12 h-12 shrink-0 rounded-xl bg-emerald-100 flex items-center justify-center text-2xl">
                          📊
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-black text-gray-800">
                            Vendor Contact List
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            Microsoft Excel · Fully editable
                          </p>

                          <p className="text-[10px] text-gray-400 mt-1">
                            Couple name, wedding date and hotel automatically
                            included.
                          </p>
                        </div>
                      </div>

                      {/* DOWNLOAD BUTTONS */}
                      <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            downloadVendorContactExcel(
                              selectedVendorContactWedding,
                              1,
                            )
                          }
                          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 text-white text-xs font-black shadow-md hover:bg-emerald-700 active:scale-95 transition"
                        >
                          📥 Download Excel Template
                          {selectedVendorContactWedding.wedding_date_2
                            ? " - Day 1"
                            : ""}
                        </button>

                        {selectedVendorContactWedding.wedding_date_2 && (
                          <button
                            type="button"
                            onClick={() =>
                              downloadVendorContactExcel(
                                selectedVendorContactWedding,
                                2,
                              )
                            }
                            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 text-white text-xs font-black shadow-md hover:bg-blue-700 active:scale-95 transition"
                          >
                            📥 Download Excel Template - Day 2
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  /* EMPTY STATE */
                  <div className="bg-white/80 rounded-3xl border border-dashed border-fuchsia-200 p-10 md:p-16 text-center">
                    <div className="text-5xl mb-4">📇</div>

                    <h3 className="text-lg font-black text-fuchsia-950">
                      No Wedding Selected
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      Select a wedding above to generate its vendor contact
                      sheet.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* WEDDING MASTER CONTROL SHEET */}
            {activePage === "masterControl" && (
              <div className="relative p-4 md:p-6">
                {/* CHECKLIST SAVING OVERLAY */}
                {masterChecklistSaving && (
                  <div className="fixed inset-0 z-[999999] bg-black/20 backdrop-blur-[2px] flex items-center justify-center">
                    <div className="bg-white rounded-3xl shadow-2xl border border-white/60 px-8 py-7 flex flex-col items-center min-w-[220px]">
                      <div className="w-10 h-10 border-4 border-fuchsia-100 border-t-fuchsia-700 rounded-full animate-spin" />

                      <p className="mt-4 text-sm font-black text-fuchsia-950">
                        Saving Changes...
                      </p>

                      <p className="mt-1 text-xs font-semibold text-gray-400">
                        Please wait
                      </p>
                    </div>
                  </div>
                )}
                {/* HEADER */}
                <div className="mb-6">
                  <h1 className="text-2xl md:text-3xl font-black text-fuchsia-950">
                    📋 Wedding Master Control Sheet
                  </h1>

                  <p className="text-sm text-fuchsia-900/70 mt-1 font-semibold">
                    Track every important task for each wedding in one place.
                  </p>
                </div>

                {/* WEDDING SELECTOR */}
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 shadow-xl p-4 md:p-5 mb-5">
                  <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-2">
                    Select Wedding
                  </label>

                  <div className="relative">
                    <input
                      type="text"
                      value={
                        masterWeddingDropdownOpen
                          ? masterWeddingSearch
                          : selectedMasterWedding
                            ? `${selectedMasterWedding.couple_name} — ${selectedMasterWedding.wedding_date || "No wedding date"}`
                            : ""
                      }
                      placeholder="Search wedding by couple name or date..."
                      onFocus={() => {
                        setMasterWeddingSearch("");
                        setMasterWeddingDropdownOpen(true);
                      }}
                      onChange={(e) => {
                        setMasterWeddingSearch(e.target.value);
                        setMasterWeddingDropdownOpen(true);
                      }}
                      onBlur={() => {
                        setTimeout(
                          () => setMasterWeddingDropdownOpen(false),
                          150,
                        );
                      }}
                      className="w-full p-3.5 pr-12 rounded-2xl border border-fuchsia-100 bg-white text-sm font-bold text-gray-800 outline-none focus:ring-2 focus:ring-fuchsia-300"
                    />

                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      🔍
                    </span>

                    {masterWeddingDropdownOpen && (
                      <div className="relative z-10 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-fuchsia-100 bg-white shadow-lg">
                        {filteredMasterWeddings.length > 0 ? (
                          filteredMasterWeddings.map((wedding) => (
                            <button
                              key={wedding.id}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={async () => {
                                const weddingId = String(wedding.id);

                                setMasterChecklistWeddingId(weddingId);
                                setMasterChecklistStatusFilter([]);
                                setMasterChecklistDeadlineFilter("");
                                setHighlightedMasterItemId(null);
                                setMasterWeddingDropdownOpen(false);
                                setMasterWeddingSearch("");

                                await fetchMasterChecklist(weddingId);
                              }}
                              className={`w-full text-left px-4 py-3 text-sm font-semibold border-b border-gray-50 transition hover:bg-fuchsia-50 ${
                                String(masterChecklistWeddingId) ===
                                String(wedding.id)
                                  ? "bg-fuchsia-100 text-fuchsia-950"
                                  : "text-gray-700"
                              }`}
                            >
                              {wedding.couple_name} —{" "}
                              {wedding.wedding_date || "No wedding date"}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-5 text-center text-sm text-gray-400">
                            No matching weddings found
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* EMPTY STATE */}
                {!masterChecklistWeddingId && (
                  <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 shadow-xl p-10 text-center">
                    <div className="text-5xl mb-4">💍</div>

                    <h2 className="text-lg font-black text-fuchsia-950">
                      Select a Wedding
                    </h2>

                    <p className="text-sm text-gray-500 mt-2">
                      Choose a wedding above to open its Master Control Sheet.
                    </p>
                  </div>
                )}

                {/* LOADING */}
                {masterChecklistWeddingId && masterChecklistLoading && (
                  <div className="bg-white rounded-3xl p-10 text-center shadow-xl">
                    <div className="text-3xl mb-3 animate-pulse">📋</div>

                    <p className="text-sm font-black text-gray-500">
                      Loading Master Control Sheet...
                    </p>
                  </div>
                )}

                {/* SELECTED WEDDING */}
                {masterChecklistWeddingId &&
                  !masterChecklistLoading &&
                  selectedMasterWedding && (
                    <>
                      {/* WEDDING SUMMARY */}
                      <div className="bg-gradient-to-br from-fuchsia-950 to-fuchsia-800 text-white rounded-3xl p-5 md:p-6 shadow-xl mb-5">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.2em] font-black text-fuchsia-200">
                              Wedding
                            </p>

                            <h2 className="text-2xl font-black mt-1">
                              {selectedMasterWedding.couple_name}
                            </h2>

                            <div className="mt-3 space-y-1 text-sm text-fuchsia-100 font-semibold">
                              <p>
                                📅{" "}
                                {selectedMasterWedding.wedding_date ||
                                  "Wedding date not added"}
                              </p>

                              <p>
                                🏨{" "}
                                {selectedMasterWedding.hotel ||
                                  "Hotel not added"}
                              </p>

                              <p>
                                💍{" "}
                                {selectedMasterWedding.service_type ||
                                  "Service not added"}
                              </p>
                            </div>
                          </div>

                          {/* PROGRESS */}
                          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 min-w-[220px]">
                            <div className="flex items-end justify-between gap-3 mb-2">
                              <div>
                                <p className="text-[10px] uppercase tracking-wider font-black text-fuchsia-200">
                                  Progress
                                </p>

                                <p className="text-2xl font-black">
                                  {checklistProgress}%
                                </p>
                              </div>

                              <p className="text-xs font-bold text-fuchsia-100">
                                {completedChecklistCount} /{" "}
                                {masterChecklistItems.length} Confirmed
                              </p>
                            </div>

                            <div className="w-full h-2.5 rounded-full bg-white/20 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                                style={{
                                  width: `${checklistProgress}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* MASTER CONTROL SHEET STATUS SUMMARY */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
                        {/* CONFIRMED */}
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-sm">
                          <p className="text-[10px] uppercase tracking-wider font-black text-emerald-700">
                            Confirmed
                          </p>

                          <p className="text-3xl font-black text-emerald-950 mt-2">
                            {completedChecklistCount}
                          </p>

                          <p className="text-xs font-semibold text-emerald-700 mt-1">
                            🟢 Completed items
                          </p>
                        </div>

                        {/* IN PROGRESS */}
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-sm">
                          <p className="text-[10px] uppercase tracking-wider font-black text-amber-700">
                            In Progress
                          </p>

                          <p className="text-3xl font-black text-amber-950 mt-2">
                            {inProgressChecklistCount}
                          </p>

                          <p className="text-xs font-semibold text-amber-700 mt-1">
                            🟡 Currently ongoing
                          </p>
                        </div>

                        {/* ACTION REQUIRED */}
                        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 shadow-sm">
                          <p className="text-[10px] uppercase tracking-wider font-black text-rose-700">
                            Action Required
                          </p>

                          <p className="text-3xl font-black text-rose-950 mt-2">
                            {actionRequiredChecklistCount}
                          </p>

                          <p className="text-xs font-semibold text-rose-700 mt-1">
                            🔴 Needs attention
                          </p>
                        </div>

                        {/* NOT STARTED */}
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-sm">
                          <p className="text-[10px] uppercase tracking-wider font-black text-slate-600">
                            Not Started
                          </p>

                          <p className="text-3xl font-black text-slate-900 mt-2">
                            {notStartedChecklistCount}
                          </p>

                          <p className="text-xs font-semibold text-slate-500 mt-1">
                            ⚪ Pending items
                          </p>
                        </div>
                      </div>

                      {/* STATUS LEGEND + SAVE ALL */}
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                        <div className="flex flex-wrap gap-2">
                          <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black">
                            🟢 Confirmed
                          </span>

                          <span className="px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-black">
                            🟡 In Progress
                          </span>

                          <span className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black">
                            🔴 Action Required
                          </span>

                          <span className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200 text-xs font-black">
                            ⚪ Not Started
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                          {/* SAVE ALL */}
                          <button
                            type="button"
                            onClick={saveAllMasterChecklistItems}
                            disabled={
                              masterChecklistSaving ||
                              masterChecklistLoading ||
                              masterChecklistItems.length === 0
                            }
                            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-fuchsia-700 text-white text-xs font-black shadow-md hover:bg-fuchsia-800 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {masterChecklistSaving
                              ? "⏳ Saving..."
                              : "💾 Save All"}
                          </button>

                          {/* GENERATE SUMMARY */}
                          <button
                            type="button"
                            onClick={generateMasterChecklistSummary}
                            disabled={
                              masterChecklistSaving ||
                              masterChecklistLoading ||
                              !selectedMasterWedding ||
                              masterChecklistItems.length === 0
                            }
                            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-black shadow-md hover:bg-blue-700 active:scale-95 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            📋 Generate Summary
                          </button>

                          {/* DOWNLOAD EXCEL */}
                          <button
                            type="button"
                            onClick={downloadMasterChecklistExcel}
                            disabled={
                              masterChecklistSaving ||
                              masterChecklistLoading ||
                              !selectedMasterWedding ||
                              masterChecklistItems.length === 0
                            }
                            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-black shadow-md hover:bg-emerald-700 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            📊 Download Excel
                          </button>
                        </div>
                      </div>

                      {/* STATUS FILTER */}
                      <div className="relative z-30 bg-white/80 backdrop-blur-xl rounded-2xl border border-white/50 shadow-sm p-4 mb-4">
                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                          <div className="w-full sm:w-72">
                            <label className="block text-xs font-black uppercase tracking-wider text-fuchsia-950 mb-2">
                              Filter by Status
                            </label>

                            <details className="relative group z-40">
                              <summary className="flex items-center justify-between gap-3 w-full px-4 py-3 rounded-xl border border-fuchsia-100 bg-white text-sm font-bold text-gray-700 cursor-pointer select-none list-none focus:outline-none focus:ring-2 focus:ring-fuchsia-300 [&::-webkit-details-marker]:hidden">
                                <span className="truncate">
                                  {masterChecklistStatusFilter.length === 0
                                    ? "All Statuses"
                                    : masterChecklistStatusFilter.length === 1
                                      ? masterChecklistStatusFilter[0]
                                      : `${masterChecklistStatusFilter.length} Statuses Selected`}
                                </span>

                                <span className="text-fuchsia-600 text-xs group-open:rotate-180 transition-transform">
                                  ▼
                                </span>
                              </summary>

                              <div className="absolute z-[100] mt-2 w-full bg-white border border-fuchsia-100 rounded-xl shadow-2xl p-3 space-y-1">
                                {[
                                  { value: "Confirmed", icon: "🟢" },
                                  { value: "In Progress", icon: "🟡" },
                                  { value: "Action Required", icon: "🔴" },
                                  { value: "Not Started", icon: "⚪" },
                                ].map((status) => (
                                  <label
                                    key={status.value}
                                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-fuchsia-50 cursor-pointer transition-colors"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={masterChecklistStatusFilter.includes(
                                        status.value,
                                      )}
                                      onChange={(e) => {
                                        setMasterChecklistStatusFilter(
                                          (current) =>
                                            e.target.checked
                                              ? [...current, status.value]
                                              : current.filter(
                                                  (value) =>
                                                    value !== status.value,
                                                ),
                                        );
                                      }}
                                      className="w-4 h-4 accent-fuchsia-700 cursor-pointer"
                                    />

                                    <span className="text-sm font-semibold text-gray-700">
                                      {status.icon} {status.value}
                                    </span>
                                  </label>
                                ))}

                                <div className="border-t border-gray-100 pt-2 mt-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMasterChecklistStatusFilter([])
                                    }
                                    className="w-full px-3 py-2 rounded-lg bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-800 text-xs font-bold transition-colors"
                                  >
                                    Clear Filters / Show All
                                  </button>
                                </div>
                              </div>
                            </details>
                          </div>

                          {/* DEADLINE DATE FILTER */}
                          <div className="w-full sm:w-64">
                            <label
                              htmlFor="masterChecklistDeadlineFilter"
                              className="block text-xs font-black uppercase tracking-wider text-fuchsia-950 mb-2"
                            >
                              Filter by Deadline
                            </label>

                            <div className="flex items-center gap-2">
                              <input
                                id="masterChecklistDeadlineFilter"
                                type="date"
                                value={masterChecklistDeadlineFilter}
                                onChange={(e) => {
                                  setMasterChecklistDeadlineFilter(
                                    e.target.value,
                                  );
                                  setShowDeadlineReminder(true);
                                }}
                                className="w-full min-w-0 px-4 py-3 rounded-xl border border-fuchsia-100 bg-white text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-fuchsia-300"
                              />

                              {masterChecklistDeadlineFilter && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMasterChecklistDeadlineFilter("")
                                  }
                                  className="shrink-0 px-3 py-3 rounded-xl bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-800 text-sm font-bold"
                                  title="Clear deadline filter"
                                  aria-label="Clear deadline filter"
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-xs font-bold text-gray-500">
                            Showing {filteredMasterChecklistItems.length} of{" "}
                            {masterChecklistItems.length} items
                          </p>
                        </div>
                      </div>

                      {/* DEADLINE REMINDER */}
                      {masterChecklistDeadlineFilter &&
                        showDeadlineReminder && (
                          <div className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 shadow-sm">
                            <div className="flex items-center gap-3">
                              <span className="text-xl">📅</span>

                              <p className="text-sm font-semibold text-amber-900">
                                These items need to be finalized before{" "}
                                <span className="font-black">
                                  {new Date(
                                    `${masterChecklistDeadlineFilter}T00:00:00`,
                                  ).toLocaleDateString("en-GB", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                  })}
                                </span>
                                .
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => setShowDeadlineReminder(false)}
                              className="shrink-0 rounded-lg px-3 py-2 text-amber-800 hover:bg-amber-100 transition-colors font-bold"
                              title="Dismiss reminder"
                              aria-label="Dismiss deadline reminder"
                            >
                              ✕
                            </button>
                          </div>
                        )}

                      {/* DESKTOP TABLE */}
                      <div className="hidden md:block bg-white/90 backdrop-blur-xl rounded-3xl border border-white/50 shadow-xl overflow-hidden">
                        <div
                          ref={masterTableScrollRef}
                          className="overflow-x-auto"
                        >
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-fuchsia-50 text-fuchsia-900 uppercase text-[10px] font-black border-b border-fuchsia-100">
                                <th className="p-3 w-10 text-center">#</th>

                                <th className="p-3 min-w-[180px]">Item</th>

                                <th className="p-3 min-w-[230px]">Sub Items</th>

                                <th className="p-3 min-w-[230px]">Remarks</th>

                                <th className="p-3 min-w-[135px]">Status</th>

                                <th className="p-3 min-w-[130px]">
                                  Responsible
                                </th>

                                <th className="p-3 min-w-[130px]">Deadline</th>

                                <th className="p-3 min-w-[140px]">Vendor</th>

                                <th className="p-3 min-w-[125px]">Contact</th>

                                <th className="p-3 min-w-[110px]">
                                  Full Amount
                                </th>

                                <th className="p-3 min-w-[360px]">
                                  Advance Payment
                                </th>

                                <th className="p-3 min-w-[120px]">Balance</th>

                                <th className="p-3 min-w-[260px]">
                                  Full Payment
                                </th>

                                <th className="p-3 min-w-[115px] text-center">
                                  Actions
                                </th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                              {filteredMasterChecklistItems.map(
                                (item, index) => (
                                  <tr
                                    key={item.id}
                                    onDragOver={(e) =>
                                      handleRowDragOver(e, "master", item.id)
                                    }
                                    onDrop={(e) =>
                                      handleRowDrop(e, "master", item.id)
                                    }
                                    style={{
                                      outline:
                                        dragOverRow?.type === "master" &&
                                        dragOverRow?.id === item.id
                                          ? "2px dashed #c026d3"
                                          : undefined,
                                      outlineOffset: "-2px",
                                    }}
                                    onClick={() =>
                                      setHighlightedMasterItemId((currentId) =>
                                        Number(currentId) === Number(item.id)
                                          ? null
                                          : item.id,
                                      )
                                    }
                                    className={`cursor-pointer transition ${
                                      Number(highlightedMasterItemId) ===
                                      Number(item.id)
                                        ? "bg-amber-100 ring-2 ring-amber-300 shadow-inner"
                                        : "hover:bg-fuchsia-50/30"
                                    }`}
                                  >
                                    <td className="p-4 text-center text-gray-400 font-bold">
                                      <div className="flex items-center justify-center gap-2">
                                        <span
                                          draggable={canReorderRows("master")}
                                          onDragStart={(e) =>
                                            handleRowDragStart(
                                              e,
                                              "master",
                                              item.id,
                                            )
                                          }
                                          onDragEnd={handleRowDragEnd}
                                          onClick={(e) => e.stopPropagation()}
                                          title={
                                            canReorderRows("master")
                                              ? "Drag to rearrange this item"
                                              : "Clear filters or wait for saving to finish"
                                          }
                                          className={`select-none text-lg leading-none transition ${
                                            canReorderRows("master")
                                              ? "cursor-grab active:cursor-grabbing text-gray-400 hover:text-fuchsia-700"
                                              : "cursor-not-allowed text-gray-200"
                                          }`}
                                        >
                                          ⠿
                                        </span>

                                        <span>{index + 1}</span>

                                        {item.status === "Confirmed" && (
                                          <span
                                            className="text-emerald-600 text-base font-black"
                                            title="Confirmed"
                                            aria-label="Confirmed"
                                          >
                                            ✓
                                          </span>
                                        )}
                                      </div>
                                    </td>

                                    <td className="p-3">
                                      <input
                                        type="text"
                                        value={item.item_name || ""}
                                        onChange={(e) =>
                                          setMasterChecklistItems((current) =>
                                            current.map((row) =>
                                              row.id === item.id
                                                ? {
                                                    ...row,
                                                    item_name: e.target.value,
                                                  }
                                                : row,
                                            ),
                                          )
                                        }
                                        className="w-full min-w-[170px] p-2 rounded-lg border border-gray-200 bg-white text-xs font-bold outline-none focus:ring-2 focus:ring-fuchsia-300"
                                      />
                                    </td>

                                    {/* SUB ITEMS */}
                                    <td className="p-3 align-top">
                                      <textarea
                                        rows={3}
                                        placeholder={
                                          "Add sub items, one per line"
                                        }
                                        value={item.subitems || ""}
                                        onChange={(e) =>
                                          setMasterChecklistItems((current) =>
                                            current.map((row) =>
                                              row.id === item.id
                                                ? {
                                                    ...row,
                                                    subitems: e.target.value,
                                                  }
                                                : row,
                                            ),
                                          )
                                        }
                                        className="w-full min-w-[210px] p-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:ring-2 focus:ring-fuchsia-300 resize-y"
                                      />
                                    </td>

                                    {/* REMARKS */}
                                    <td className="p-3 align-top">
                                      <textarea
                                        rows={3}
                                        placeholder="Add remarks"
                                        value={item.remarks || ""}
                                        onChange={(e) =>
                                          setMasterChecklistItems((current) =>
                                            current.map((row) =>
                                              row.id === item.id
                                                ? {
                                                    ...row,
                                                    remarks: e.target.value,
                                                  }
                                                : row,
                                            ),
                                          )
                                        }
                                        className="w-full min-w-[210px] p-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:ring-2 focus:ring-fuchsia-300 resize-y"
                                      />
                                    </td>

                                    <td className="p-3">
                                      <select
                                        value={item.status}
                                        onChange={(e) =>
                                          setMasterChecklistItems((current) =>
                                            current.map((row) =>
                                              row.id === item.id
                                                ? {
                                                    ...row,
                                                    status: e.target.value,
                                                  }
                                                : row,
                                            ),
                                          )
                                        }
                                        className={`w-full min-w-[125px] p-2 rounded-lg border text-[11px] font-black outline-none focus:ring-2 focus:ring-fuchsia-300 ${
                                          item.status === "Confirmed"
                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                            : item.status === "In Progress"
                                              ? "bg-amber-50 text-amber-700 border-amber-200"
                                              : item.status ===
                                                  "Action Required"
                                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                                : "bg-gray-50 text-gray-600 border-gray-200"
                                        }`}
                                      >
                                        <option value="Confirmed">
                                          🟢 Confirmed
                                        </option>

                                        <option value="In Progress">
                                          🟡 In Progress
                                        </option>

                                        <option value="Action Required">
                                          🔴 Action Required
                                        </option>

                                        <option value="Not Started">
                                          ⚪ Not Started
                                        </option>
                                      </select>
                                    </td>

                                    <td className="p-3">
                                      <input
                                        type="text"
                                        placeholder="Responsible person"
                                        value={item.responsible || ""}
                                        onChange={(e) =>
                                          setMasterChecklistItems((current) =>
                                            current.map((row) =>
                                              row.id === item.id
                                                ? {
                                                    ...row,
                                                    responsible: e.target.value,
                                                  }
                                                : row,
                                            ),
                                          )
                                        }
                                        className="w-full min-w-[120px] p-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:ring-2 focus:ring-fuchsia-300"
                                      />
                                    </td>

                                    <td className="p-3">
                                      <input
                                        type="date"
                                        value={item.deadline || ""}
                                        onChange={(e) =>
                                          setMasterChecklistItems((current) =>
                                            current.map((row) =>
                                              row.id === item.id
                                                ? {
                                                    ...row,
                                                    deadline: e.target.value,
                                                  }
                                                : row,
                                            ),
                                          )
                                        }
                                        className="w-full min-w-[120px] p-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:ring-2 focus:ring-fuchsia-300"
                                      />
                                    </td>

                                    {/* VENDOR COMPANY */}
                                    <td className="p-2 align-middle">
                                      <input
                                        type="text"
                                        placeholder="Vendor name/company"
                                        value={item.vendor_company || ""}
                                        onChange={(e) =>
                                          setMasterChecklistItems((current) =>
                                            current.map((row) =>
                                              row.id === item.id
                                                ? {
                                                    ...row,
                                                    vendor_company:
                                                      e.target.value,
                                                  }
                                                : row,
                                            ),
                                          )
                                        }
                                        className="w-full min-w-[150px] p-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:ring-2 focus:ring-fuchsia-300"
                                      />
                                    </td>

                                    {/* VENDOR CONTACT */}
                                    <td className="p-2 align-middle">
                                      <input
                                        type="tel"
                                        placeholder="07X XXX XXXX"
                                        value={item.vendor_contact || ""}
                                        onChange={(e) =>
                                          setMasterChecklistItems((current) =>
                                            current.map((row) =>
                                              row.id === item.id
                                                ? {
                                                    ...row,
                                                    vendor_contact:
                                                      e.target.value,
                                                  }
                                                : row,
                                            ),
                                          )
                                        }
                                        className="w-full min-w-[125px] p-2 rounded-lg border border-gray-200 bg-white text-xs outline-none focus:ring-2 focus:ring-fuchsia-300"
                                      />
                                    </td>

                                    {/* FULL AMOUNT */}
                                    <td className="p-2 align-middle">
                                      <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="Full amount"
                                        value={item.full_amount ?? ""}
                                        onChange={(e) =>
                                          setMasterChecklistItems((current) =>
                                            current.map((row) =>
                                              row.id === item.id
                                                ? {
                                                    ...row,
                                                    full_amount: e.target.value,
                                                  }
                                                : row,
                                            ),
                                          )
                                        }
                                        className="w-[100px] p-2 rounded-lg border border-fuchsia-200 bg-white text-[11px] outline-none focus:ring-2 focus:ring-fuchsia-300"
                                      />
                                    </td>

                                    {/* ADVANCE PAYMENT */}
                                    <td className="p-2 align-middle">
                                      <div className="flex items-center gap-2 whitespace-nowrap">
                                        <label className="flex items-center gap-1 text-[11px] font-bold cursor-pointer">
                                          <input
                                            type="radio"
                                            name={`advance-payment-${item.id}`}
                                            checked={
                                              !Boolean(
                                                item.advance_payment_done,
                                              )
                                            }
                                            onChange={() =>
                                              setMasterChecklistItems(
                                                (current) =>
                                                  current.map((row) =>
                                                    row.id === item.id
                                                      ? {
                                                          ...row,
                                                          advance_payment_done: false,
                                                          advance_payment_amount:
                                                            "",
                                                          advance_payment_date:
                                                            "",
                                                        }
                                                      : row,
                                                  ),
                                              )
                                            }
                                          />
                                          No
                                        </label>

                                        <label className="flex items-center gap-1 text-[11px] font-bold cursor-pointer">
                                          <input
                                            type="radio"
                                            name={`advance-payment-${item.id}`}
                                            checked={Boolean(
                                              item.advance_payment_done,
                                            )}
                                            onChange={() =>
                                              setMasterChecklistItems(
                                                (current) =>
                                                  current.map((row) =>
                                                    row.id === item.id
                                                      ? {
                                                          ...row,
                                                          advance_payment_done: true,
                                                        }
                                                      : row,
                                                  ),
                                              )
                                            }
                                          />
                                          Done
                                        </label>

                                        {Boolean(item.advance_payment_done) && (
                                          <>
                                            <input
                                              type="number"
                                              min="0"
                                              step="0.01"
                                              placeholder="Amount"
                                              value={
                                                item.advance_payment_amount ??
                                                ""
                                              }
                                              onChange={(e) =>
                                                setMasterChecklistItems(
                                                  (current) =>
                                                    current.map((row) =>
                                                      row.id === item.id
                                                        ? {
                                                            ...row,
                                                            advance_payment_amount:
                                                              e.target.value,
                                                          }
                                                        : row,
                                                    ),
                                                )
                                              }
                                              className="w-[90px] p-2 rounded-lg border border-amber-200 bg-amber-50/40 text-[11px]"
                                            />

                                            <input
                                              type="date"
                                              value={
                                                item.advance_payment_date || ""
                                              }
                                              onChange={(e) =>
                                                setMasterChecklistItems(
                                                  (current) =>
                                                    current.map((row) =>
                                                      row.id === item.id
                                                        ? {
                                                            ...row,
                                                            advance_payment_date:
                                                              e.target.value,
                                                          }
                                                        : row,
                                                    ),
                                                )
                                              }
                                              className="w-[125px] p-2 rounded-lg border border-amber-200 bg-amber-50/40 text-[11px]"
                                            />
                                          </>
                                        )}
                                      </div>
                                    </td>

                                    {/* REMAINING BALANCE */}
                                    <td className="p-2 align-middle">
                                      <input
                                        type="text"
                                        readOnly
                                        value={
                                          Boolean(item.full_payment_done)
                                            ? "Fully Paid"
                                            : Math.max(
                                                (parseFloat(item.full_amount) ||
                                                  0) -
                                                  (Boolean(
                                                    item.advance_payment_done,
                                                  )
                                                    ? parseFloat(
                                                        item.advance_payment_amount,
                                                      ) || 0
                                                    : 0),
                                                0,
                                              ).toLocaleString()
                                        }
                                        className={`w-[110px] p-2 rounded-lg border text-[11px] font-black cursor-not-allowed ${
                                          Boolean(item.full_payment_done)
                                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                            : "border-gray-200 bg-gray-100 text-gray-700"
                                        }`}
                                      />
                                    </td>

                                    {/* FULL PAYMENT */}
                                    <td className="p-2 align-middle">
                                      <div className="flex items-center gap-2 whitespace-nowrap">
                                        <label className="flex items-center gap-1 text-[11px] font-bold cursor-pointer">
                                          <input
                                            type="radio"
                                            name={`full-payment-${item.id}`}
                                            checked={
                                              !Boolean(item.full_payment_done)
                                            }
                                            onChange={() =>
                                              setMasterChecklistItems(
                                                (current) =>
                                                  current.map((row) =>
                                                    row.id === item.id
                                                      ? {
                                                          ...row,
                                                          full_payment_done: false,
                                                          full_payment_date: "",
                                                        }
                                                      : row,
                                                  ),
                                              )
                                            }
                                          />
                                          No
                                        </label>

                                        <label className="flex items-center gap-1 text-[11px] font-bold cursor-pointer">
                                          <input
                                            type="radio"
                                            name={`full-payment-${item.id}`}
                                            checked={Boolean(
                                              item.full_payment_done,
                                            )}
                                            onChange={() =>
                                              setMasterChecklistItems(
                                                (current) =>
                                                  current.map((row) =>
                                                    row.id === item.id
                                                      ? {
                                                          ...row,
                                                          full_payment_done: true,
                                                        }
                                                      : row,
                                                  ),
                                              )
                                            }
                                          />
                                          Done
                                        </label>

                                        {Boolean(item.full_payment_done) && (
                                          <input
                                            type="date"
                                            value={item.full_payment_date || ""}
                                            onChange={(e) =>
                                              setMasterChecklistItems(
                                                (current) =>
                                                  current.map((row) =>
                                                    row.id === item.id
                                                      ? {
                                                          ...row,
                                                          full_payment_date:
                                                            e.target.value,
                                                        }
                                                      : row,
                                                  ),
                                              )
                                            }
                                            className="w-[125px] p-2 rounded-lg border border-emerald-200 bg-emerald-50/40 text-[11px]"
                                          />
                                        )}
                                      </div>
                                    </td>

                                    <td className="p-3">
                                      <div className="flex items-center justify-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateMasterChecklistItem(item)
                                          }
                                          disabled={masterChecklistSaving}
                                          className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black hover:bg-emerald-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                          {masterChecklistSaving
                                            ? "Saving..."
                                            : "Save"}
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() =>
                                            deleteMasterChecklistItem(item.id)
                                          }
                                          disabled={masterChecklistSaving}
                                          className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black hover:bg-rose-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                          ✕
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ),
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* FLOATING HORIZONTAL SCROLLBAR */}
                      <div
                        ref={masterFloatingScrollRef}
                        onScroll={(e) => {
                          const table = masterTableScrollRef.current;

                          if (table) {
                            table.scrollLeft = e.currentTarget.scrollLeft;
                          }
                        }}
                        aria-label="Master Control Sheet horizontal scrollbar"
                        className="fixed bottom-0 z-[100] overflow-x-scroll overflow-y-hidden bg-gray-100 border border-gray-300 rounded-t-lg shadow-lg"
                        style={{
                          display: masterScrollInfo.visible ? "block" : "none",
                          left: masterScrollInfo.left,
                          width: masterScrollInfo.width,
                          height: "22px",
                          scrollbarWidth: "auto",
                          scrollbarColor: "#9333ea #e5e7eb",
                        }}
                      >
                        <div
                          style={{
                            width: masterScrollInfo.contentWidth,
                            height: "1px",
                          }}
                        />
                      </div>

                      {/* MOBILE CARDS */}
                      <div className="md:hidden space-y-3">
                        {filteredMasterChecklistItems.map((item, index) => (
                          <div
                            key={item.id}
                            className="bg-white/90 rounded-2xl border border-white/50 shadow-md overflow-hidden"
                          >
                            <div className="flex justify-end gap-2 px-4 pt-3">
                              <button
                                type="button"
                                disabled={
                                  index === 0 || !canReorderRows("master")
                                }
                                onClick={() =>
                                  moveRowByDirection("master", item.id, -1)
                                }
                                className="px-3 py-1.5 rounded-lg border border-fuchsia-200 text-fuchsia-700 text-[10px] font-bold disabled:opacity-30"
                              >
                                ↑ Move Up
                              </button>

                              <button
                                type="button"
                                disabled={
                                  index === masterChecklistItems.length - 1 ||
                                  !canReorderRows("master")
                                }
                                onClick={() =>
                                  moveRowByDirection("master", item.id, 1)
                                }
                                className="px-3 py-1.5 rounded-lg border border-fuchsia-200 text-fuchsia-700 text-[10px] font-bold disabled:opacity-30"
                              >
                                ↓ Move Down
                              </button>
                            </div>

                            {/* COLLAPSED MOBILE ITEM HEADER */}
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedMasterChecklistItemId((current) =>
                                  current === item.id ? null : item.id,
                                )
                              }
                              className="w-full flex items-center gap-3 p-4 text-left active:bg-fuchsia-50 transition"
                            >
                              {/* ITEM NUMBER */}
                              <div className="shrink-0 flex items-center gap-1.5">
                                <span className="w-8 h-8 rounded-full bg-fuchsia-100 text-fuchsia-700 flex items-center justify-center text-xs font-black">
                                  {index + 1}
                                </span>

                                {item.status === "Confirmed" && (
                                  <span
                                    className="text-emerald-600 text-lg font-black"
                                    title="Confirmed"
                                    aria-label="Confirmed"
                                  >
                                    ✓
                                  </span>
                                )}
                              </div>

                              {/* ITEM NAME + STATUS */}
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-black text-gray-800 truncate">
                                  {item.item_name || "Untitled Item"}
                                </p>

                                <div className="mt-1">
                                  <span
                                    className={`inline-flex items-center px-2 py-1 rounded-full text-[10px] font-black ${
                                      item.status === "Confirmed"
                                        ? "bg-emerald-50 text-emerald-700"
                                        : item.status === "In Progress"
                                          ? "bg-amber-50 text-amber-700"
                                          : item.status === "Action Required"
                                            ? "bg-rose-50 text-rose-700"
                                            : "bg-gray-100 text-gray-600"
                                    }`}
                                  >
                                    {item.status === "Confirmed"
                                      ? "🟢 Confirmed"
                                      : item.status === "In Progress"
                                        ? "🟡 In Progress"
                                        : item.status === "Action Required"
                                          ? "🔴 Action Required"
                                          : "⚪ Not Started"}
                                  </span>
                                </div>
                              </div>

                              {/* EXPAND / COLLAPSE ARROW */}
                              <span
                                className={`w-9 h-9 shrink-0 rounded-full bg-fuchsia-50 text-fuchsia-700 flex items-center justify-center text-lg font-black transition-transform duration-200 ${
                                  expandedMasterChecklistItemId === item.id
                                    ? "rotate-180"
                                    : ""
                                }`}
                              >
                                ⌄
                              </span>
                            </button>

                            {/* EXPANDED CARD CONTENT */}
                            {expandedMasterChecklistItemId === item.id && (
                              <div className="p-4 pt-1 border-t border-gray-100">
                                <div className="flex justify-end mb-3">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      deleteMasterChecklistItem(item.id)
                                    }
                                    disabled={masterChecklistSaving}
                                    className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 border border-rose-100 font-black"
                                  >
                                    ✕
                                  </button>
                                </div>

                                <div className="space-y-3">
                                  <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">
                                      Item
                                    </label>

                                    <input
                                      type="text"
                                      value={item.item_name || ""}
                                      onChange={(e) =>
                                        setMasterChecklistItems((current) =>
                                          current.map((row) =>
                                            row.id === item.id
                                              ? {
                                                  ...row,
                                                  item_name: e.target.value,
                                                }
                                              : row,
                                          ),
                                        )
                                      }
                                      className="w-full p-3 rounded-xl border border-gray-200 font-bold text-sm"
                                    />
                                  </div>

                                  {/* SUB ITEMS */}
                                  <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">
                                      Sub Items
                                    </label>

                                    <textarea
                                      rows={4}
                                      placeholder="Enter sub items, one per line"
                                      value={item.subitems || ""}
                                      onChange={(e) =>
                                        setMasterChecklistItems((current) =>
                                          current.map((row) =>
                                            row.id === item.id
                                              ? {
                                                  ...row,
                                                  subitems: e.target.value,
                                                }
                                              : row,
                                          ),
                                        )
                                      }
                                      className="w-full p-3 rounded-xl border border-gray-200 text-sm resize-y"
                                    />
                                  </div>

                                  {/* REMARKS */}
                                  <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">
                                      Remarks
                                    </label>

                                    <textarea
                                      rows={3}
                                      placeholder="Enter remarks"
                                      value={item.remarks || ""}
                                      onChange={(e) =>
                                        setMasterChecklistItems((current) =>
                                          current.map((row) =>
                                            row.id === item.id
                                              ? {
                                                  ...row,
                                                  remarks: e.target.value,
                                                }
                                              : row,
                                          ),
                                        )
                                      }
                                      className="w-full p-3 rounded-xl border border-gray-200 text-sm resize-y"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">
                                      Status
                                    </label>

                                    <select
                                      value={item.status}
                                      onChange={(e) =>
                                        setMasterChecklistItems((current) =>
                                          current.map((row) =>
                                            row.id === item.id
                                              ? {
                                                  ...row,
                                                  status: e.target.value,
                                                }
                                              : row,
                                          ),
                                        )
                                      }
                                      className="w-full p-3 rounded-xl border border-gray-200 text-sm font-black"
                                    >
                                      <option value="Confirmed">
                                        🟢 Confirmed
                                      </option>

                                      <option value="In Progress">
                                        🟡 In Progress
                                      </option>

                                      <option value="Action Required">
                                        🔴 Action Required
                                      </option>

                                      <option value="Not Started">
                                        ⚪ Not Started
                                      </option>
                                    </select>
                                  </div>

                                  <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">
                                      Responsible
                                    </label>

                                    <input
                                      type="text"
                                      placeholder="Responsible person"
                                      value={item.responsible || ""}
                                      onChange={(e) =>
                                        setMasterChecklistItems((current) =>
                                          current.map((row) =>
                                            row.id === item.id
                                              ? {
                                                  ...row,
                                                  responsible: e.target.value,
                                                }
                                              : row,
                                          ),
                                        )
                                      }
                                      className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">
                                      Deadline
                                    </label>

                                    <input
                                      type="date"
                                      value={item.deadline || ""}
                                      onChange={(e) =>
                                        setMasterChecklistItems((current) =>
                                          current.map((row) =>
                                            row.id === item.id
                                              ? {
                                                  ...row,
                                                  deadline: e.target.value,
                                                }
                                              : row,
                                          ),
                                        )
                                      }
                                      className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                                    />
                                  </div>

                                  {/* VENDOR DETAILS */}
                                  <div className="border-t border-gray-100 pt-3">
                                    <p className="text-xs font-black text-fuchsia-900 mb-3">
                                      🏢 Vendor Details
                                    </p>

                                    <div className="space-y-3">
                                      <div>
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">
                                          Vendor / Company Name
                                        </label>

                                        <input
                                          type="text"
                                          placeholder="Vendor name/company"
                                          value={item.vendor_company || ""}
                                          onChange={(e) =>
                                            setMasterChecklistItems((current) =>
                                              current.map((row) =>
                                                row.id === item.id
                                                  ? {
                                                      ...row,
                                                      vendor_company:
                                                        e.target.value,
                                                    }
                                                  : row,
                                              ),
                                            )
                                          }
                                          className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                                        />
                                      </div>

                                      <div>
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">
                                          Contact Number
                                        </label>

                                        <input
                                          type="tel"
                                          placeholder="07X XXX XXXX"
                                          value={item.vendor_contact || ""}
                                          onChange={(e) =>
                                            setMasterChecklistItems((current) =>
                                              current.map((row) =>
                                                row.id === item.id
                                                  ? {
                                                      ...row,
                                                      vendor_contact:
                                                        e.target.value,
                                                    }
                                                  : row,
                                              ),
                                            )
                                          }
                                          className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">
                                      Full Amount
                                    </label>

                                    <input
                                      type="number"
                                      min="0"
                                      step="0.01"
                                      placeholder="Full amount"
                                      value={item.full_amount ?? ""}
                                      onChange={(e) =>
                                        setMasterChecklistItems((current) =>
                                          current.map((row) =>
                                            row.id === item.id
                                              ? {
                                                  ...row,
                                                  full_amount: e.target.value,
                                                }
                                              : row,
                                          ),
                                        )
                                      }
                                      className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                                    />
                                  </div>

                                  {/* ADVANCE PAYMENT */}
                                  <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-3">
                                    <p className="text-xs font-black text-amber-800 mb-3">
                                      💰 Advance Payment
                                    </p>

                                    <div className="flex gap-5">
                                      <label className="flex items-center gap-2 text-sm font-bold">
                                        <input
                                          type="radio"
                                          name={`mobile-advance-${item.id}`}
                                          checked={
                                            !Boolean(item.advance_payment_done)
                                          }
                                          onChange={() =>
                                            setMasterChecklistItems((current) =>
                                              current.map((row) =>
                                                row.id === item.id
                                                  ? {
                                                      ...row,
                                                      advance_payment_done: false,
                                                      advance_payment_amount:
                                                        "",
                                                      advance_payment_date: "",
                                                    }
                                                  : row,
                                              ),
                                            )
                                          }
                                        />
                                        No
                                      </label>

                                      <label className="flex items-center gap-2 text-sm font-bold">
                                        <input
                                          type="radio"
                                          name={`mobile-advance-${item.id}`}
                                          checked={Boolean(
                                            item.advance_payment_done,
                                          )}
                                          onChange={() =>
                                            setMasterChecklistItems((current) =>
                                              current.map((row) =>
                                                row.id === item.id
                                                  ? {
                                                      ...row,
                                                      advance_payment_done: true,
                                                    }
                                                  : row,
                                              ),
                                            )
                                          }
                                        />
                                        Done
                                      </label>
                                    </div>

                                    {Boolean(item.advance_payment_done) && (
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                                        <input
                                          type="number"
                                          min="0"
                                          step="0.01"
                                          placeholder="Advance amount"
                                          value={
                                            item.advance_payment_amount ?? ""
                                          }
                                          onChange={(e) =>
                                            setMasterChecklistItems((current) =>
                                              current.map((row) =>
                                                row.id === item.id
                                                  ? {
                                                      ...row,
                                                      advance_payment_amount:
                                                        e.target.value,
                                                    }
                                                  : row,
                                              ),
                                            )
                                          }
                                          className="w-full p-3 rounded-xl border border-amber-200 bg-white text-sm"
                                        />

                                        <input
                                          type="date"
                                          value={
                                            item.advance_payment_date || ""
                                          }
                                          onChange={(e) =>
                                            setMasterChecklistItems((current) =>
                                              current.map((row) =>
                                                row.id === item.id
                                                  ? {
                                                      ...row,
                                                      advance_payment_date:
                                                        e.target.value,
                                                    }
                                                  : row,
                                              ),
                                            )
                                          }
                                          className="w-full p-3 rounded-xl border border-amber-200 bg-white text-sm"
                                        />
                                      </div>
                                    )}
                                  </div>

                                  <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">
                                      Remaining Balance
                                    </label>

                                    <input
                                      type="text"
                                      readOnly
                                      value={
                                        Boolean(item.full_payment_done)
                                          ? "Fully Paid"
                                          : Math.max(
                                              (parseFloat(item.full_amount) ||
                                                0) -
                                                (Boolean(
                                                  item.advance_payment_done,
                                                )
                                                  ? parseFloat(
                                                      item.advance_payment_amount,
                                                    ) || 0
                                                  : 0),
                                              0,
                                            ).toLocaleString()
                                      }
                                      className={`w-full p-3 rounded-xl border text-sm font-black ${
                                        Boolean(item.full_payment_done)
                                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                          : "border-gray-200 bg-gray-100 text-gray-700"
                                      }`}
                                    />
                                  </div>

                                  {/* FULL PAYMENT */}
                                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3">
                                    <p className="text-xs font-black text-emerald-800 mb-3">
                                      💳 Full Payment
                                    </p>

                                    <div className="flex gap-5">
                                      <label className="flex items-center gap-2 text-sm font-bold">
                                        <input
                                          type="radio"
                                          name={`mobile-full-${item.id}`}
                                          checked={
                                            !Boolean(item.full_payment_done)
                                          }
                                          onChange={() =>
                                            setMasterChecklistItems((current) =>
                                              current.map((row) =>
                                                row.id === item.id
                                                  ? {
                                                      ...row,
                                                      full_payment_done: false,
                                                      full_payment_amount: "",
                                                      full_payment_date: "",
                                                    }
                                                  : row,
                                              ),
                                            )
                                          }
                                        />
                                        No
                                      </label>

                                      <label className="flex items-center gap-2 text-sm font-bold">
                                        <input
                                          type="radio"
                                          name={`mobile-full-${item.id}`}
                                          checked={Boolean(
                                            item.full_payment_done,
                                          )}
                                          onChange={() =>
                                            setMasterChecklistItems((current) =>
                                              current.map((row) =>
                                                row.id === item.id
                                                  ? {
                                                      ...row,
                                                      full_payment_done: true,
                                                    }
                                                  : row,
                                              ),
                                            )
                                          }
                                        />
                                        Done
                                      </label>
                                    </div>

                                    {Boolean(item.full_payment_done) && (
                                      <div className="mt-3">
                                        <input
                                          type="date"
                                          value={item.full_payment_date || ""}
                                          onChange={(e) =>
                                            setMasterChecklistItems((current) =>
                                              current.map((row) =>
                                                row.id === item.id
                                                  ? {
                                                      ...row,
                                                      full_payment_date:
                                                        e.target.value,
                                                    }
                                                  : row,
                                              ),
                                            )
                                          }
                                          className="w-full p-3 rounded-xl border border-emerald-200 bg-white text-sm"
                                        />
                                      </div>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateMasterChecklistItem(item)
                                    }
                                    disabled={masterChecklistSaving}
                                    className="w-full p-3 rounded-xl bg-emerald-600 text-white text-sm font-black shadow active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                                  >
                                    {masterChecklistSaving
                                      ? "⏳ Saving..."
                                      : "Save Changes"}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* ADD NEW ITEM */}
                      <div className="mt-5 bg-fuchsia-50/80 border border-fuchsia-100 rounded-3xl p-4 md:p-5 shadow">
                        <div className="mb-4">
                          <h3 className="text-base font-black text-fuchsia-900">
                            ＋ Add New Checklist Item
                          </h3>

                          <p className="text-xs text-fuchsia-800/60 font-semibold mt-1">
                            This item will be added only to{" "}
                            {selectedMasterWedding.couple_name}'s checklist.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-3">
                          <input
                            type="text"
                            placeholder="Checklist item name"
                            value={newChecklistItem.item_name}
                            onChange={(e) =>
                              setNewChecklistItem({
                                ...newChecklistItem,
                                item_name: e.target.value,
                              })
                            }
                            className="p-3 rounded-xl border border-fuchsia-100 bg-white text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                          />

                          <select
                            value={newChecklistItem.status}
                            onChange={(e) =>
                              setNewChecklistItem({
                                ...newChecklistItem,
                                status: e.target.value,
                              })
                            }
                            className="p-3 rounded-xl border border-fuchsia-100 bg-white text-xs font-bold"
                          >
                            <option value="Not Started">⚪ Not Started</option>

                            <option value="In Progress">🟡 In Progress</option>

                            <option value="Action Required">
                              🔴 Action Required
                            </option>

                            <option value="Confirmed">🟢 Confirmed</option>
                          </select>

                          <input
                            type="text"
                            placeholder="Responsible"
                            value={newChecklistItem.responsible}
                            onChange={(e) =>
                              setNewChecklistItem({
                                ...newChecklistItem,
                                responsible: e.target.value,
                              })
                            }
                            className="p-3 rounded-xl border border-fuchsia-100 bg-white text-sm"
                          />

                          <input
                            type="date"
                            value={newChecklistItem.deadline}
                            onChange={(e) =>
                              setNewChecklistItem({
                                ...newChecklistItem,
                                deadline: e.target.value,
                              })
                            }
                            className="p-3 rounded-xl border border-fuchsia-100 bg-white text-sm"
                          />

                          <button
                            type="button"
                            onClick={addMasterChecklistItem}
                            className="px-5 py-3 rounded-xl bg-fuchsia-700 text-white text-sm font-black shadow hover:bg-fuchsia-800 active:scale-95 transition whitespace-nowrap"
                          >
                            ＋ Add Item
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                          <textarea
                            rows={3}
                            placeholder="Sub items (one per line)"
                            value={newChecklistItem.subitems}
                            onChange={(e) =>
                              setNewChecklistItem((current) => ({
                                ...current,
                                subitems: e.target.value,
                              }))
                            }
                            className="w-full p-3 rounded-xl border border-fuchsia-100 bg-white text-sm resize-y"
                          />

                          <textarea
                            rows={3}
                            placeholder="Remarks"
                            value={newChecklistItem.remarks}
                            onChange={(e) =>
                              setNewChecklistItem((current) => ({
                                ...current,
                                remarks: e.target.value,
                              }))
                            }
                            className="w-full p-3 rounded-xl border border-fuchsia-100 bg-white text-sm resize-y"
                          />
                        </div>
                      </div>
                    </>
                  )}
              </div>
            )}

            {/* WEDDING BUDGET PLANNER */}
            {activePage === "budgetPlanner" && (
              <div className="relative p-4 md:p-6">
                {budgetSaving && (
                  <div className="fixed inset-0 z-[999999] bg-black/20 backdrop-blur-[2px] flex items-center justify-center">
                    <div className="bg-white rounded-3xl shadow-2xl border border-white/60 px-8 py-7 flex flex-col items-center">
                      <div className="w-10 h-10 border-4 border-fuchsia-100 border-t-fuchsia-700 rounded-full animate-spin" />
                      <p className="mt-4 text-sm font-black text-fuchsia-950">
                        Saving Changes...
                      </p>
                    </div>
                  </div>
                )}
                <div className="mb-6">
                  <h1 className="text-2xl md:text-3xl font-black text-fuchsia-950">
                    💰 Wedding Budget Planner
                  </h1>
                  <p className="text-sm text-fuchsia-900/70 mt-1 font-semibold">
                    Plan and track each wedding's estimated expenses.
                  </p>
                </div>
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 shadow-xl p-4 md:p-5 mb-5">
                  <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-2">
                    Select Wedding
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={
                        budgetWeddingDropdownOpen
                          ? budgetWeddingSearch
                          : selectedBudgetWedding
                            ? `${selectedBudgetWedding.couple_name} — ${selectedBudgetWedding.wedding_date || "No wedding date"}`
                            : ""
                      }
                      placeholder="Search wedding by couple name or date..."
                      onFocus={() => {
                        setBudgetWeddingSearch("");
                        setBudgetWeddingDropdownOpen(true);
                      }}
                      onChange={(e) => {
                        setBudgetWeddingSearch(e.target.value);
                        setBudgetWeddingDropdownOpen(true);
                      }}
                      onBlur={() => {
                        setTimeout(
                          () => setBudgetWeddingDropdownOpen(false),
                          150,
                        );
                      }}
                      className="w-full p-3.5 pr-12 rounded-2xl border border-fuchsia-100 bg-white text-sm font-bold text-gray-800 outline-none focus:ring-2 focus:ring-fuchsia-300"
                    />

                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      🔍
                    </span>

                    {budgetWeddingDropdownOpen && (
                      <div className="relative z-10 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-fuchsia-100 bg-white shadow-lg">
                        {filteredBudgetWeddings.length > 0 ? (
                          filteredBudgetWeddings.map((wedding) => (
                            <button
                              key={wedding.id}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={async () => {
                                const id = String(wedding.id);

                                setBudgetWeddingId(id);
                                setExpandedBudgetItemId(null);
                                setHighlightedBudgetItemId(null);
                                setBudgetItems([]);
                                setBudgetWeddingDropdownOpen(false);
                                setBudgetWeddingSearch("");

                                await fetchWeddingBudget(id);
                              }}
                              className={`w-full text-left px-4 py-3 text-sm font-semibold border-b border-gray-50 transition hover:bg-fuchsia-50 ${
                                String(budgetWeddingId) === String(wedding.id)
                                  ? "bg-fuchsia-100 text-fuchsia-950"
                                  : "text-gray-700"
                              }`}
                            >
                              {wedding.couple_name} —{" "}
                              {wedding.wedding_date || "No wedding date"}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-5 text-center text-sm text-gray-400">
                            No matching weddings found
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {!budgetWeddingId && (
                  <div className="bg-white/80 rounded-3xl shadow-xl p-10 text-center text-gray-500">
                    💍 Select a wedding to open its budget planner.
                  </div>
                )}
                {budgetWeddingId && budgetLoading && (
                  <div className="bg-white rounded-3xl shadow-xl p-10 text-center font-bold text-fuchsia-950">
                    Loading Wedding Budget...
                  </div>
                )}
                {budgetWeddingId && !budgetLoading && selectedBudgetWedding && (
                  <>
                    <div className="bg-gradient-to-br from-fuchsia-950 to-fuchsia-800 text-white rounded-3xl p-5 md:p-6 shadow-xl mb-5">
                      <p className="text-[10px] uppercase tracking-[0.2em] font-black text-fuchsia-200">
                        Wedding Budget
                      </p>
                      <h2 className="text-xl md:text-2xl font-black mt-1">
                        {selectedBudgetWedding.couple_name}
                      </h2>
                      <p className="text-xs mt-2 text-fuchsia-100">
                        📅{" "}
                        {selectedBudgetWedding.wedding_date || "Date not set"} ·
                        🏨 {selectedBudgetWedding.hotel || "Venue not set"}
                      </p>

                      <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {[
                          {
                            label: "ESTIMATED",
                            amount: budgetTotal,
                            dot: "bg-gray-300",
                          },
                          {
                            label: "ACTUAL SPENT",
                            amount: budgetActualTotal,
                            dot: "bg-amber-400",
                          },
                          {
                            label: "PAID SO FAR",
                            amount: budgetPaidTotal,
                            dot: "bg-emerald-400",
                          },
                          {
                            label: "STILL TO PAY (PENDING)",
                            amount: budgetPendingTotal,
                            dot: "bg-rose-400",
                          },
                        ].map((summary) => (
                          <div
                            key={summary.label}
                            className="bg-white rounded-2xl p-4 shadow-sm border border-fuchsia-100 min-w-0"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 ${summary.dot}`}
                              />
                              <p className="text-[10px] uppercase tracking-wider font-bold text-gray-500">
                                {summary.label}
                              </p>
                            </div>

                            <p className="text-lg md:text-xl font-black text-gray-950 mt-2 break-words">
                              Rs.{" "}
                              {summary.amount.toLocaleString("en-LK", {
                                maximumFractionDigits: 2,
                              })}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 justify-end mb-5">
                      <button
                        type="button"
                        onClick={() => saveBudgetItems()}
                        disabled={budgetSaving || !budgetItems.length}
                        className="px-5 py-3 rounded-xl bg-fuchsia-700 text-white text-xs font-black shadow-md disabled:opacity-50"
                      >
                        💾 Save All
                      </button>
                      <button
                        type="button"
                        onClick={downloadBudgetExcel}
                        disabled={budgetSaving || !budgetItems.length}
                        className="px-5 py-3 rounded-xl bg-emerald-600 text-white text-xs font-black shadow-md disabled:opacity-50"
                      >
                        📊 Download Excel
                      </button>
                    </div>
                    <div className="hidden md:block bg-white/90 backdrop-blur-xl rounded-3xl border border-white/50 shadow-xl overflow-x-auto mb-5">
                      <table className="w-full min-w-[1500px] text-xs">
                        <thead className="bg-fuchsia-950 text-white">
                          <tr>
                            {[
                              "#",
                              "Item",
                              "Sub-items",
                              "Remarks",
                              "Estimated Amount (LKR)",
                              "Actual Amount (LKR)",
                              "Paid So Far (LKR)",
                              "Pending Amount (LKR)",
                              "Due Date",
                              "Payment Status",
                              "Actions",
                            ].map((heading) => (
                              <th
                                key={heading}
                                className="px-3 py-4 text-left font-black"
                              >
                                {heading}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {budgetItems.map((item, index) => (
                            <tr
                              key={item.id}
                              onDragOver={(e) =>
                                handleRowDragOver(e, "budget", item.id)
                              }
                              onDrop={(e) =>
                                handleRowDrop(e, "budget", item.id)
                              }
                              style={{
                                outline:
                                  dragOverRow?.type === "budget" &&
                                  dragOverRow?.id === item.id
                                    ? "2px dashed #c026d3"
                                    : undefined,
                                outlineOffset: "-2px",
                              }}
                              onClick={() =>
                                setHighlightedBudgetItemId((currentId) =>
                                  Number(currentId) === Number(item.id)
                                    ? null
                                    : item.id,
                                )
                              }
                              className={`cursor-pointer border-b border-fuchsia-50 align-top transition ${
                                Number(highlightedBudgetItemId) ===
                                Number(item.id)
                                  ? "bg-amber-100 ring-2 ring-amber-300 shadow-inner"
                                  : "hover:bg-fuchsia-50/30"
                              }`}
                            >
                              <td className="p-3 font-black text-fuchsia-800">
                                <div className="flex items-center gap-2">
                                  <span
                                    draggable={canReorderRows("budget")}
                                    onDragStart={(e) =>
                                      handleRowDragStart(e, "budget", item.id)
                                    }
                                    onDragEnd={handleRowDragEnd}
                                    onClick={(e) => e.stopPropagation()}
                                    title="Drag to rearrange this item"
                                    className={`select-none text-lg leading-none transition ${
                                      canReorderRows("budget")
                                        ? "cursor-grab active:cursor-grabbing text-gray-400 hover:text-fuchsia-700"
                                        : "cursor-not-allowed text-gray-200"
                                    }`}
                                  >
                                    ⠿
                                  </span>

                                  <span>{index + 1}</span>
                                </div>
                              </td>
                              <td className="p-2">
                                <input
                                  value={item.item_name || ""}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "item_name",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full min-w-[160px] p-2.5 rounded-xl border border-fuchsia-100 text-xs"
                                />
                              </td>
                              <td className="p-2">
                                <textarea
                                  rows={3}
                                  value={item.subitems || ""}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "subitems",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full min-w-[200px] p-2.5 rounded-xl border border-fuchsia-100 text-xs"
                                  placeholder="One sub-item per line"
                                />
                              </td>
                              <td className="p-2">
                                <textarea
                                  rows={3}
                                  value={item.remarks || ""}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "remarks",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full min-w-[180px] p-2.5 rounded-xl border border-fuchsia-100 text-xs"
                                />
                              </td>
                              <td className="p-2">
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={item.estimated_amount ?? ""}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "estimated_amount",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full min-w-[120px] p-2.5 rounded-xl border border-fuchsia-100 text-xs"
                                />
                              </td>

                              {/* ACTUAL AMOUNT */}
                              <td className="p-2">
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={item.actual_amount ?? ""}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "actual_amount",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full min-w-[120px] p-2.5 rounded-xl border border-fuchsia-100 text-xs"
                                />
                              </td>

                              {/* PAID SO FAR */}
                              <td className="p-2">
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={item.paid_amount ?? ""}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "paid_amount",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full min-w-[120px] p-2.5 rounded-xl border border-fuchsia-100 text-xs"
                                />
                              </td>

                              {/* PENDING AMOUNT - AUTO CALCULATED */}
                              <td className="p-2">
                                <div className="w-full min-w-[130px] p-2.5 rounded-xl border border-rose-100 bg-rose-50 text-rose-700 text-xs font-black">
                                  Rs.{" "}
                                  {Math.max(
                                    0,
                                    (Number(item.actual_amount) || 0) -
                                      (Number(item.paid_amount) || 0),
                                  ).toLocaleString("en-LK", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}
                                </div>
                              </td>

                              {/* PAYMENT DUE DATE */}
                              <td className="p-2">
                                <input
                                  type="date"
                                  value={String(item.due_date || "").slice(
                                    0,
                                    10,
                                  )}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "due_date",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full min-w-[140px] p-2.5 rounded-xl border border-fuchsia-100 text-xs"
                                />
                              </td>

                              {/* AUTOMATIC PAYMENT STATUS */}
                              <td className="p-2">
                                <BudgetPaymentBadge item={item} />
                              </td>

                              <td className="p-2">
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => saveBudgetItems(item)}
                                    disabled={budgetSaving}
                                    className="px-3 py-2 bg-emerald-600 text-white rounded-xl font-black disabled:opacity-50"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteBudgetItem(item.id)}
                                    disabled={budgetSaving}
                                    className="px-3 py-2 bg-rose-50 text-rose-600 rounded-xl font-black disabled:opacity-50"
                                  >
                                    ✕
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="md:hidden space-y-3 mb-5">
                      {budgetItems.map((item, index) => (
                        <div
                          key={item.id}
                          className="bg-white/90 rounded-2xl border border-white/50 shadow-md overflow-hidden"
                        >
                          <div className="flex justify-end gap-2 px-4 pt-3">
                            <button
                              type="button"
                              disabled={
                                index === 0 || !canReorderRows("budget")
                              }
                              onClick={() =>
                                moveRowByDirection("budget", item.id, -1)
                              }
                              className="px-3 py-1.5 rounded-lg border border-fuchsia-200 text-fuchsia-700 text-[10px] font-bold disabled:opacity-30"
                            >
                              ↑ Move Up
                            </button>

                            <button
                              type="button"
                              disabled={
                                index === budgetItems.length - 1 ||
                                !canReorderRows("budget")
                              }
                              onClick={() =>
                                moveRowByDirection("budget", item.id, 1)
                              }
                              className="px-3 py-1.5 rounded-lg border border-fuchsia-200 text-fuchsia-700 text-[10px] font-bold disabled:opacity-30"
                            >
                              ↓ Move Down
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedBudgetItemId((current) =>
                                current === item.id ? null : item.id,
                              )
                            }
                            className="w-full flex items-center gap-3 p-4 text-left active:bg-fuchsia-50 transition"
                          >
                            <span className="w-8 h-8 shrink-0 rounded-full bg-fuchsia-100 text-fuchsia-700 flex items-center justify-center text-xs font-black">
                              {index + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-black text-gray-800 truncate">
                                {item.item_name || "Untitled Item"}
                              </p>
                              <p className="text-xs text-fuchsia-700 mt-1">
                                {item.estimated_amount === "" ||
                                item.estimated_amount == null
                                  ? "Not budgeted"
                                  : `LKR ${Number(item.estimated_amount).toLocaleString("en-LK")}`}
                              </p>
                            </div>
                            <span
                              className={`w-9 h-9 shrink-0 rounded-full bg-fuchsia-50 text-fuchsia-700 flex items-center justify-center text-lg font-black transition-transform duration-200 ${expandedBudgetItemId === item.id ? "rotate-180" : ""}`}
                            >
                              ⌄
                            </span>
                          </button>
                          {expandedBudgetItemId === item.id && (
                            <div className="p-4 pt-3 border-t border-gray-100 space-y-3">
                              {[
                                { key: "item_name", label: "Item" },
                                {
                                  key: "subitems",
                                  label: "Sub-items (one per line)",
                                  multiline: true,
                                },
                                {
                                  key: "remarks",
                                  label: "Remarks",
                                  multiline: true,
                                },
                              ].map((field) => (
                                <label key={field.key} className="block">
                                  <span className="block text-xs font-black text-gray-500 mb-1">
                                    {field.label}
                                  </span>
                                  {field.multiline ? (
                                    <textarea
                                      rows={4}
                                      value={item[field.key] || ""}
                                      onChange={(e) =>
                                        changeBudgetField(
                                          item.id,
                                          field.key,
                                          e.target.value,
                                        )
                                      }
                                      className="w-full p-3 rounded-xl border border-fuchsia-100 text-sm"
                                    />
                                  ) : (
                                    <input
                                      value={item[field.key] || ""}
                                      onChange={(e) =>
                                        changeBudgetField(
                                          item.id,
                                          field.key,
                                          e.target.value,
                                        )
                                      }
                                      className="w-full p-3 rounded-xl border border-fuchsia-100 text-sm"
                                    />
                                  )}
                                </label>
                              ))}
                              <label className="block">
                                <span className="block text-xs font-black text-gray-500 mb-1">
                                  Estimated Amount (LKR)
                                </span>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={item.estimated_amount ?? ""}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "estimated_amount",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full p-3 rounded-xl border border-fuchsia-100 text-sm"
                                />
                              </label>

                              {/* Actual Amount */}
                              <label className="block">
                                <span className="block text-xs font-black text-gray-500 mb-1">
                                  Actual Amount (LKR)
                                </span>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={item.actual_amount ?? ""}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "actual_amount",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full p-3 rounded-xl border border-fuchsia-100 text-sm"
                                />
                              </label>

                              {/* Paid So Far */}
                              <label className="block">
                                <span className="block text-xs font-black text-gray-500 mb-1">
                                  Paid So Far (LKR)
                                </span>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={item.paid_amount ?? ""}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "paid_amount",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full p-3 rounded-xl border border-fuchsia-100 text-sm"
                                />
                              </label>

                              {/* Pending Amount - Auto Calculated */}
                              <div className="rounded-xl border border-rose-100 bg-rose-50 p-3">
                                <span className="block text-xs font-black text-rose-600 mb-1">
                                  Pending Amount (LKR)
                                </span>
                                <p className="text-lg font-black text-rose-700">
                                  Rs.{" "}
                                  {Math.max(
                                    0,
                                    (Number(item.actual_amount) || 0) -
                                      (Number(item.paid_amount) || 0),
                                  ).toLocaleString("en-LK", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}
                                </p>
                              </div>

                              {/* Payment Due Date */}
                              <label className="block">
                                <span className="block text-xs font-black text-gray-500 mb-1">
                                  Payment Due Date
                                </span>
                                <input
                                  type="date"
                                  value={String(item.due_date || "").slice(
                                    0,
                                    10,
                                  )}
                                  onChange={(e) =>
                                    changeBudgetField(
                                      item.id,
                                      "due_date",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full p-3 rounded-xl border border-fuchsia-100 text-sm"
                                />
                              </label>

                              {/* Automatic Payment Status */}
                              <div className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 border border-gray-100 p-3">
                                <span className="text-xs font-black text-gray-600">
                                  Payment Status
                                </span>
                                <BudgetPaymentBadge item={item} />
                              </div>

                              <button
                                type="button"
                                onClick={() => saveBudgetItems(item)}
                                disabled={budgetSaving}
                                className="w-full p-3 rounded-xl bg-emerald-600 text-white text-sm font-black disabled:opacity-50"
                              >
                                Save Changes
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteBudgetItem(item.id)}
                                disabled={budgetSaving}
                                className="w-full p-3 rounded-xl bg-rose-50 text-rose-600 text-sm font-black disabled:opacity-50"
                              >
                                ✕ Delete Item
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 shadow-xl p-4 md:p-5">
                      <h3 className="text-lg font-black text-fuchsia-950 mb-4">
                        ＋ Add New Budget Item
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          placeholder="Item name *"
                          value={newBudgetItem.item_name}
                          onChange={(e) =>
                            setNewBudgetItem((current) => ({
                              ...current,
                              item_name: e.target.value,
                            }))
                          }
                          className="p-3 rounded-xl border border-fuchsia-100 text-sm"
                        />
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Estimated Amount (LKR)"
                          value={newBudgetItem.estimated_amount}
                          onChange={(e) =>
                            setNewBudgetItem((current) => ({
                              ...current,
                              estimated_amount: e.target.value,
                            }))
                          }
                          className="p-3 rounded-xl border border-fuchsia-100 text-sm"
                        />

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Actual Amount (LKR)"
                          value={newBudgetItem.actual_amount}
                          onChange={(e) =>
                            setNewBudgetItem((current) => ({
                              ...current,
                              actual_amount: e.target.value,
                            }))
                          }
                          className="p-3 rounded-xl border border-fuchsia-100 text-sm"
                        />

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Paid So Far (LKR)"
                          value={newBudgetItem.paid_amount}
                          onChange={(e) =>
                            setNewBudgetItem((current) => ({
                              ...current,
                              paid_amount: e.target.value,
                            }))
                          }
                          className="p-3 rounded-xl border border-fuchsia-100 text-sm"
                        />

                        <label className="block">
                          <span className="block text-xs font-black text-gray-500 mb-1">
                            Payment Due Date
                          </span>
                          <input
                            type="date"
                            value={newBudgetItem.due_date}
                            onChange={(e) =>
                              setNewBudgetItem((current) => ({
                                ...current,
                                due_date: e.target.value,
                              }))
                            }
                            className="w-full p-3 rounded-xl border border-fuchsia-100 text-sm"
                          />
                        </label>

                        <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
                          <span className="text-xs font-black text-gray-500">
                            Payment Status:
                          </span>
                          <BudgetPaymentBadge item={newBudgetItem} />
                        </div>

                        <textarea
                          rows={3}
                          placeholder="Sub-items (one per line)"
                          value={newBudgetItem.subitems}
                          onChange={(e) =>
                            setNewBudgetItem((current) => ({
                              ...current,
                              subitems: e.target.value,
                            }))
                          }
                          className="p-3 rounded-xl border border-fuchsia-100 text-sm"
                        />
                        <textarea
                          rows={3}
                          placeholder="Remarks"
                          value={newBudgetItem.remarks}
                          onChange={(e) =>
                            setNewBudgetItem((current) => ({
                              ...current,
                              remarks: e.target.value,
                            }))
                          }
                          className="p-3 rounded-xl border border-fuchsia-100 text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={addBudgetItem}
                        disabled={budgetSaving}
                        className="mt-4 px-5 py-3 rounded-xl bg-fuchsia-700 text-white text-sm font-black shadow disabled:opacity-50"
                      >
                        ＋ Add Item
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            <WindowsFlagFix />
          </div>
        </div>
      </div>
      {/* INPUT / EDIT DIALOG FORM MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-md flex items-end md:items-center justify-center z-[999999] md:p-4">
          <div className="relative z-[1000000] bg-white w-full md:max-w-3xl md:rounded-3xl rounded-t-[2rem] shadow-2xl border border-gray-100 h-[92vh] md:h-auto md:max-h-[92vh] overflow-hidden flex flex-col animate-scale-in">
            <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-xl border-b px-4 md:px-6 py-4">
              <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-3 md:hidden" />

              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">
                  {formData.id
                    ? "Modify Wedding File"
                    : "Add New Wedding Record"}
                </h2>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-700 transition flex items-center justify-center text-lg font-bold active:scale-95"
                >
                  ✕
                </button>
              </div>
            </div>
            <form
              onSubmit={handleSubmit}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto px-4 py-5 md:p-6 space-y-5 pb-32">
                <div className="grid grid-cols-[1fr_105px] md:grid-cols-3 gap-3 items-end">
                  <div className="col-span-1 md:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Couple Name *
                    </label>
                    <input
                      type="text"
                      name="couple_name"
                      required
                      value={formData.couple_name}
                      onChange={handleInputChange}
                      className="w-full p-3.5 md:p-2.5 border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Country
                    </label>
                    <select
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className="w-full p-3.5 md:p-2.5 bg-white border rounded-lg text-sm outline-none font-medium text-gray-700"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.flag} {c.code}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      {formData.wedding_type === "Two days"
                        ? "Wedding Date — Day 1"
                        : "Wedding Date"}
                    </label>
                    <input
                      type="date"
                      name="wedding_date"
                      value={formData.wedding_date}
                      onChange={handleInputChange}
                      className="w-full p-3.5 md:p-2.5 border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      {formData.wedding_type === "Two days"
                        ? "Guest Count — Day 1"
                        : "Guest Count"}
                    </label>
                    <div className="flex gap-1">
                      <select
                        name="guest_count"
                        value={
                          [100, 150, 200, 250, 300, 350, 400].includes(
                            Number(formData.guest_count),
                          )
                            ? formData.guest_count
                            : ""
                        }
                        onChange={handleInputChange}
                        className="w-1/2 p-3.5 md:p-2.5 bg-white border rounded-lg text-sm outline-none"
                      >
                        <option value="">Select count</option>
                        <option value="100">100</option>
                        <option value="150">150</option>
                        <option value="200">200</option>
                        <option value="250">250</option>
                        <option value="300">300</option>
                        <option value="350">350</option>
                        <option value="400">400</option>
                      </select>
                      <input
                        type="number"
                        name="guest_count"
                        placeholder="Or type..."
                        value={formData.guest_count}
                        onChange={handleInputChange}
                        className="w-1/2 p-3.5 md:p-2.5 border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      {formData.wedding_type === "Two days"
                        ? "Hotel / Venue — Day 1"
                        : "Hotel / Venue"}
                    </label>

                    <input
                      type="text"
                      name="hotel"
                      value={formData.hotel || ""}
                      autoComplete="off"
                      onFocus={() => setIsHotelDropdownOpen(true)}
                      onChange={(e) => {
                        handleInputChange(e);
                        setIsHotelDropdownOpen(true);
                      }}
                      onBlur={() => {
                        setTimeout(() => {
                          setIsHotelDropdownOpen(false);
                        }, 150);
                      }}
                      placeholder="Type hotel or venue name..."
                      className="w-full p-3.5 md:p-2.5 border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm"
                    />

                    {isHotelDropdownOpen &&
                      getHotelSuggestions(formData.hotel).length > 0 && (
                        <div className="absolute z-[20000] left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl max-h-56 overflow-y-auto">
                          {getHotelSuggestions(formData.hotel).map((hotel) => (
                            <button
                              key={hotel.id}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();

                                selectHotelSuggestion("hotel", hotel.name);
                              }}
                              className="w-full text-left px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-fuchsia-50 border-b border-gray-100 last:border-b-0"
                            >
                              {hotel.name}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Function Time
                    </label>

                    <div className="flex items-center gap-3 min-h-[46px] px-3 border rounded-lg bg-white">
                      <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-gray-700">
                        <input
                          type="radio"
                          name="function_time"
                          value="Morning"
                          checked={formData.function_time === "Morning"}
                          onChange={handleInputChange}
                          className="accent-fuchsia-600"
                        />
                        Morning
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-gray-700">
                        <input
                          type="radio"
                          name="function_time"
                          value="Evening"
                          checked={formData.function_time === "Evening"}
                          onChange={handleInputChange}
                          className="accent-fuchsia-600"
                        />
                        Evening
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      {formData.wedding_type === "Two days"
                        ? "Service Type — Day 1"
                        : "Service Type"}
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        setIsServiceDropdownOpen(!isServiceDropdownOpen)
                      }
                      className="w-full p-3.5 md:p-2.5 bg-white border rounded-lg text-sm outline-none text-left flex items-center justify-between"
                    >
                      <span className="truncate">
                        {Array.isArray(formData.service_type) &&
                        formData.service_type.length > 0
                          ? formData.service_type.join(", ")
                          : "Please select service type"}
                      </span>

                      <span className="text-gray-400">▾</span>
                    </button>

                    {isServiceDropdownOpen && (
                      <div className="absolute z-[10000] mt-2 w-full bg-white border border-gray-100 rounded-xl shadow-xl p-2 space-y-1">
                        {SERVICE_TYPE_OPTIONS.map((service) => (
                          <label
                            key={service}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-emerald-50 cursor-pointer text-sm"
                          >
                            <input
                              type="checkbox"
                              checked={
                                Array.isArray(formData.service_type) &&
                                formData.service_type.includes(service)
                              }
                              onChange={(e) => {
                                const current = Array.isArray(
                                  formData.service_type,
                                )
                                  ? formData.service_type
                                  : [];

                                const updatedServices = e.target.checked
                                  ? [...current, service]
                                  : current.filter((s) => s !== service);

                                const updatedServicePrices = {
                                  ...(formData.service_prices || {}),
                                };

                                const updatedServiceDiscounts = {
                                  ...(formData.service_discounts || {}),
                                };

                                const updatedServiceDates = {
                                  ...(formData.service_dates || {}),
                                };

                                if (!e.target.checked) {
                                  delete updatedServicePrices[service];
                                  delete updatedServiceDiscounts[service];
                                  delete updatedServiceDates[service];
                                }
                                let updatedForm = {
                                  ...formData,
                                  service_type: updatedServices,
                                  service_prices: updatedServicePrices,
                                  service_discounts: updatedServiceDiscounts,
                                  service_dates: updatedServiceDates,
                                };

                                if (updatedServices.length > 1) {
                                  const totalServicePrice =
                                    updatedServices.reduce(
                                      (sum, selectedService) =>
                                        sum +
                                        Number(
                                          updatedServicePrices[
                                            selectedService
                                          ] || 0,
                                        ),
                                      0,
                                    );

                                  updatedForm.package_price =
                                    totalServicePrice || "";
                                }

                                updatedForm = calculateAgreedPrice(updatedForm);

                                setFormData(updatedForm);

                                if (!updatedForm.id) {
                                  localStorage.setItem(
                                    DRAFT_KEY,
                                    JSON.stringify(updatedForm),
                                  );
                                }
                              }}
                              className="accent-emerald-600"
                            />

                            <span className="font-medium text-gray-700">
                              {service}
                            </span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                  {Array.isArray(formData.service_type) &&
                    formData.service_type.length === 1 &&
                    requiresSeparateDate(formData.service_type[0]) && (
                      <div className="md:col-span-2 rounded-2xl bg-fuchsia-50/70 border border-fuchsia-100 p-3">
                        <label className="block text-xs font-black text-fuchsia-700 uppercase mb-2">
                          Function Date - {formData.service_type[0]}
                        </label>

                        <ServiceDatePicker
                          service={formData.service_type[0]}
                          value={
                            formData.service_dates?.[
                              formData.service_type[0]
                            ] || ""
                          }
                          onChange={(date) =>
                            handleServiceDateChange(
                              formData.service_type[0],
                              date,
                            )
                          }
                        />
                      </div>
                    )}
                  {Array.isArray(formData.service_type) &&
                    formData.service_type.length > 1 && (
                      <div className="md:col-span-2 rounded-2xl bg-fuchsia-50/70 border border-fuchsia-100 p-3 space-y-3">
                        <div>
                          <p className="text-xs font-black text-fuchsia-700 uppercase">
                            Service Prices
                          </p>
                          <p className="text-[10px] text-gray-500 font-semibold">
                            Enter custom price for each selected service. Total
                            will become package price.
                          </p>
                        </div>

                        {formData.service_type.map((service) => (
                          <div
                            key={service}
                            className="grid grid-cols-1 md:grid-cols-[1fr_140px_120px_85px] gap-3 items-end"
                          >
                            <div className="grid grid-cols-1 md:grid-cols-[1fr_160px] gap-2 items-center min-w-0">
                              <label className="text-xs font-bold text-gray-700">
                                {service}
                              </label>

                              <ServiceDatePicker
                                service={service}
                                value={formData.service_dates?.[service] || ""}
                                onChange={(date) =>
                                  handleServiceDateChange(service, date)
                                }
                              />
                            </div>

                            <input
                              type="number"
                              value={formData.service_prices?.[service] || ""}
                              onChange={(e) => {
                                const updatedServicePrices = {
                                  ...(formData.service_prices || {}),
                                  [service]: e.target.value,
                                };

                                let updatedForm = {
                                  ...formData,
                                  service_prices: updatedServicePrices,
                                };

                                updatedForm = calculateAgreedPrice(updatedForm);
                                setFormData(updatedForm);

                                if (!updatedForm.id) {
                                  localStorage.setItem(
                                    DRAFT_KEY,
                                    JSON.stringify(updatedForm),
                                  );
                                }
                              }}
                              placeholder="Price"
                              className="w-full p-3.5 md:p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                            />

                            <input
                              type="number"
                              value={
                                formData.service_discounts?.[service]?.value ||
                                ""
                              }
                              onChange={(e) => {
                                const updatedServiceDiscounts = {
                                  ...(formData.service_discounts || {}),
                                  [service]: {
                                    ...(formData.service_discounts?.[
                                      service
                                    ] || { type: "percentage" }),
                                    value: e.target.value,
                                  },
                                };

                                let updatedForm = {
                                  ...formData,
                                  service_discounts: updatedServiceDiscounts,
                                };

                                updatedForm = calculateAgreedPrice(updatedForm);
                                setFormData(updatedForm);

                                if (!updatedForm.id) {
                                  localStorage.setItem(
                                    DRAFT_KEY,
                                    JSON.stringify(updatedForm),
                                  );
                                }
                              }}
                              placeholder="Discount"
                              className="w-full p-3.5 md:p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300"
                            />

                            <select
                              value={
                                formData.service_discounts?.[service]?.type ||
                                "percentage"
                              }
                              onChange={(e) => {
                                const updatedServiceDiscounts = {
                                  ...(formData.service_discounts || {}),
                                  [service]: {
                                    ...(formData.service_discounts?.[service] ||
                                      {}),
                                    type: e.target.value,
                                  },
                                };

                                let updatedForm = {
                                  ...formData,
                                  service_discounts: updatedServiceDiscounts,
                                };

                                updatedForm = calculateAgreedPrice(updatedForm);
                                setFormData(updatedForm);

                                if (!updatedForm.id) {
                                  localStorage.setItem(
                                    DRAFT_KEY,
                                    JSON.stringify(updatedForm),
                                  );
                                }
                              }}
                              className="w-full p-3.5 md:p-2.5 border rounded-xl text-sm font-black bg-white outline-none"
                            >
                              <option value="percentage">%</option>
                              <option value="fixed">LKR</option>
                            </select>
                          </div>
                        ))}
                      </div>
                    )}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Wedding Type
                    </label>
                    <select
                      name="wedding_type"
                      value={formData.wedding_type}
                      onChange={handleInputChange}
                      className="w-full p-3.5 md:p-2.5 bg-white border rounded-lg text-sm outline-none"
                    >
                      <option value="One day">One day</option>
                      <option value="Two days">Two days</option>
                    </select>
                  </div>
                </div>

                {formData.wedding_type === "Two days" && (
                  <div className="rounded-2xl border border-fuchsia-200 bg-fuchsia-50/40 p-4 md:p-5 space-y-4">
                    <div>
                      <h3 className="text-sm font-black text-fuchsia-800">
                        Day 2 Wedding Details
                      </h3>

                      <p className="text-xs text-gray-500 mt-1">
                        Additional details for the second wedding day
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* DAY 2 DATE */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                          Wedding Date — Day 2
                        </label>

                        <input
                          type="date"
                          name="wedding_date_2"
                          value={formData.wedding_date_2 || ""}
                          onChange={handleInputChange}
                          className="w-full p-3.5 md:p-2.5 border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm bg-white"
                        />
                      </div>

                      {/* DAY 2 GUEST COUNT */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                          Guest Count — Day 2
                        </label>

                        <div className="flex gap-1">
                          <select
                            name="guest_count_2"
                            value={
                              [100, 150, 200, 250, 300, 350, 400].includes(
                                Number(formData.guest_count_2),
                              )
                                ? formData.guest_count_2
                                : ""
                            }
                            onChange={handleInputChange}
                            className="w-1/2 p-3.5 md:p-2.5 bg-white border rounded-lg text-sm outline-none"
                          >
                            <option value="">Select count</option>
                            <option value="100">100</option>
                            <option value="150">150</option>
                            <option value="200">200</option>
                            <option value="250">250</option>
                            <option value="300">300</option>
                            <option value="350">350</option>
                            <option value="400">400</option>
                          </select>

                          <input
                            type="number"
                            name="guest_count_2"
                            placeholder="Or type..."
                            value={formData.guest_count_2 || ""}
                            onChange={handleInputChange}
                            min="0"
                            className="w-1/2 p-3.5 md:p-2.5 border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* DAY 2 VENUE */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                          Hotel / Venue — Day 2
                        </label>

                        <input
                          type="text"
                          name="hotel_2"
                          value={formData.hotel_2 || ""}
                          autoComplete="off"
                          onFocus={() => setIsHotel2DropdownOpen(true)}
                          onChange={(e) => {
                            handleInputChange(e);
                            setIsHotel2DropdownOpen(true);
                          }}
                          onBlur={() => {
                            setTimeout(() => {
                              setIsHotel2DropdownOpen(false);
                            }, 150);
                          }}
                          placeholder="Type hotel or venue name..."
                          className="w-full p-3.5 md:p-2.5 border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm"
                        />

                        {isHotel2DropdownOpen &&
                          getHotelSuggestions(formData.hotel_2).length > 0 && (
                            <div className="absolute z-[20000] left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl max-h-56 overflow-y-auto">
                              {getHotelSuggestions(formData.hotel_2).map(
                                (hotel) => (
                                  <button
                                    key={hotel.id}
                                    type="button"
                                    onMouseDown={(e) => {
                                      e.preventDefault();

                                      selectHotelSuggestion(
                                        "hotel_2",
                                        hotel.name,
                                      );
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-purple-50 border-b border-gray-100 last:border-b-0"
                                  >
                                    {hotel.name}
                                  </button>
                                ),
                              )}
                            </div>
                          )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                          Function Time — Day 2
                        </label>

                        <div className="flex items-center gap-3 min-h-[46px] px-3 border rounded-lg bg-white">
                          <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-gray-700">
                            <input
                              type="radio"
                              name="function_time_2"
                              value="Morning"
                              checked={formData.function_time_2 === "Morning"}
                              onChange={handleInputChange}
                              className="accent-purple-600"
                            />
                            Morning
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-gray-700">
                            <input
                              type="radio"
                              name="function_time_2"
                              value="Evening"
                              checked={formData.function_time_2 === "Evening"}
                              onChange={handleInputChange}
                              className="accent-purple-600"
                            />
                            Evening
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* DAY 2 SERVICE TYPE */}
                    <div className="relative">
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Service Type — Day 2
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          setIsSecondServiceDropdownOpen(
                            !isSecondServiceDropdownOpen,
                          )
                        }
                        className="w-full p-3.5 md:p-2.5 bg-white border rounded-lg text-sm outline-none text-left flex items-center justify-between"
                      >
                        <span className="truncate">
                          {Array.isArray(formData.service_type_2) &&
                          formData.service_type_2.length > 0
                            ? formData.service_type_2.join(", ")
                            : "Please select Day 2 service type"}
                        </span>

                        <span className="text-gray-400">▾</span>
                      </button>

                      {isSecondServiceDropdownOpen && (
                        <div className="absolute z-[10000] mt-2 w-full bg-white border border-gray-100 rounded-xl shadow-xl p-2 space-y-1">
                          {SERVICE_TYPE_OPTIONS.map((service) => (
                            <label
                              key={service}
                              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-emerald-50 cursor-pointer text-sm"
                            >
                              <input
                                type="checkbox"
                                checked={
                                  Array.isArray(formData.service_type_2) &&
                                  formData.service_type_2.includes(service)
                                }
                                onChange={(e) => {
                                  const current = Array.isArray(
                                    formData.service_type_2,
                                  )
                                    ? formData.service_type_2
                                    : [];

                                  const updatedServices = e.target.checked
                                    ? [...current, service]
                                    : current.filter((s) => s !== service);

                                  const updatedForm = {
                                    ...formData,
                                    service_type_2: updatedServices,
                                  };

                                  setFormData(updatedForm);

                                  if (!updatedForm.id) {
                                    localStorage.setItem(
                                      DRAFT_KEY,
                                      JSON.stringify(updatedForm),
                                    );
                                  }
                                }}
                                className="accent-emerald-600"
                              />

                              <span className="font-medium text-gray-700">
                                {service}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Bridesmaid
                    </label>
                    <select
                      name="bridesmaid_option"
                      value={formData.bridesmaid_option}
                      onChange={handleInputChange}
                      className="w-full p-3.5 md:p-2.5 bg-white border rounded-lg text-sm outline-none"
                    >
                      <option value="">Please select</option>
                      <option value="Without bridesmaid">
                        Without bridesmaid
                      </option>
                      <option value="With bridesmaid">With bridesmaid</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full p-3.5 md:p-2.5 bg-white border rounded-lg text-sm outline-none"
                    >
                      <option value="Inquiry">Inquiry</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-2 gap-3 bg-fuchsia-50/50 p-3 rounded-xl border border-fuchsia-100">
                  <div className="flex items-center justify-between col-span-2 mb-1">
                    <h3 className="text-xs font-black uppercase tracking-wider text-fuchsia-700">
                      Price Details
                    </h3>

                    <button
                      type="button"
                      onClick={clearPriceFields}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 text-[11px] font-black hover:bg-rose-100 transition"
                    >
                      Clear Prices
                    </button>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-fuchsia-800 mb-1">
                      Package Price (LKR)
                    </label>
                    <input
                      type="number"
                      name="package_price"
                      placeholder={
                        Array.isArray(formData.service_type) &&
                        formData.service_type.length > 1
                          ? "Auto total from services"
                          : "Enter package price"
                      }
                      value={formData.package_price}
                      onChange={handleInputChange}
                      disabled={
                        Array.isArray(formData.service_type) &&
                        formData.service_type.length > 1
                      }
                      className="w-full p-3.5 md:p-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm disabled:bg-gray-100 disabled:text-gray-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-fuchsia-800 mb-1">
                      {formData.discount_type === "fixed"
                        ? "Discount Amount"
                        : "Discount Rate"}
                    </label>

                    <div className="flex">
                      <input
                        type="number"
                        name="discount_rate"
                        value={formData.discount_rate}
                        onChange={handleInputChange}
                        placeholder={
                          formData.discount_type === "fixed"
                            ? "Enter LKR amount"
                            : "Enter % amount"
                        }
                        className="w-full p-3.5 md:p-2.5 bg-white border rounded-l-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm"
                      />

                      <select
                        name="discount_type"
                        value={formData.discount_type}
                        onChange={handleInputChange}
                        className="w-[50px] p-3.5 md:p-2.5 border rounded-r-xl bg-fuchsia-50 text-fuchsia-800 font-black outline-none focus:ring-2 focus:ring-fuchsia-300 text-xs"
                      >
                        <option value="percentage">%</option>
                        <option value="fixed" className="text-[12px]">
                          LKR
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-fuchsia-800 mb-1">
                      Transport Cost
                    </label>

                    <input
                      type="number"
                      name="transport_cost"
                      value={formData.transport_cost}
                      onChange={handleInputChange}
                      placeholder="Enter transport cost"
                      className="w-full p-3.5 md:p-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-fuchsia-800 mb-1">
                      Agreed Price (LKR)
                    </label>
                    <input
                      type="number"
                      name="agreed_price"
                      placeholder="Final agreed price"
                      value={formData.agreed_price}
                      readOnly
                      className="w-full p-3.5 md:p-2.5 bg-gray-100 border rounded-lg outline-none text-sm font-bold text-fuchsia-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-fuchsia-800 mb-1">
                      Advance Paid (LKR)
                    </label>
                    <input
                      type="number"
                      name="advance_paid"
                      placeholder="Booking advance"
                      value={formData.advance_paid}
                      onChange={handleInputChange}
                      className="w-full p-3.5 md:p-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-fuchsia-800 mb-1">
                      Advance Paid Date
                    </label>
                    <input
                      type="date"
                      name="advance_paid_date"
                      value={formData.advance_paid_date || ""}
                      onChange={handleInputChange}
                      className="w-full p-3.5 md:p-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Paid Amount (LKR)
                    </label>
                    <input
                      type="number"
                      name="paid_amount"
                      placeholder="Total received"
                      value={formData.paid_amount}
                      readOnly
                      className="w-full p-3 border rounded-xl bg-gray-50 text-gray-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Paid Date
                    </label>
                    <input
                      type="date"
                      name="paid_date"
                      value={formData.paid_date}
                      onChange={handleInputChange}
                      className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-fuchsia-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      New Payment Amount
                    </label>
                    <input
                      type="number"
                      name="new_payment"
                      value={formData.new_payment}
                      onChange={handleInputChange}
                      placeholder="Enter latest payment only"
                      className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-fuchsia-300"
                    />
                    <p className="text-[10px] text-gray-400 mt-1">
                      Enter only the amount customer paid now. System will add
                      it to total paid.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Contact No.
                  </label>
                  <input
                    type="text"
                    name="contact_no"
                    value={formData.contact_no}
                    onChange={handleInputChange}
                    className="w-full p-3.5 md:p-2.5 border rounded-lg focus:ring-2 focus:ring-fuchsia-300 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Remarks
                  </label>
                  <textarea
                    name="remarks"
                    rows="2"
                    value={formData.remarks}
                    onChange={handleInputChange}
                    className="w-full p-3.5 md:p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-fuchsia-300 outline-none"
                  ></textarea>
                </div>
              </div>

              <div className="mx-auto sticky bottom-0 z-20 bg-white/95 backdrop-blur-xl border-t p-4 flex gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.08)]">
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem(DRAFT_KEY);

                    setFormData({
                      id: null,
                      couple_name: "",
                      wedding_date: "",
                      hotel: "",
                      service_type: [],
                      wedding_type: "One day",
                      guest_count: "",
                      contact_no: "",
                      bridesmaid_option: "",
                      package_price: "",
                      discount_rate: "",
                      agreed_price: "",
                      advance_paid: "",
                      status: "Inquiry",
                      remarks: "",
                      country: "Local",
                      advance_paid_date: "",
                      paid_amount: "",
                      paid_date: "",
                      new_payment: "",
                      discount_type: "percentage",
                    });

                    triggerNotification(
                      "All inquiry fields cleared successfully.",
                      "delete",
                    );
                  }}
                  className="px-4 py-2 border border-rose-200 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 text-sm font-semibold transition"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAppBusy}
                  className="px-5 py-2 bg-fuchsia-200 text-black rounded-lg font-bold hover:bg-fuchsia-300 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isInvoiceModalOpen && selectedInvoiceItem && (
        <div className="fixed inset-0 z-[999999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 md:p-6">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b bg-white">
              <div>
                <h2 className="text-lg font-black text-fuchsia-950">
                  Invoice Preview
                </h2>
                <p className="text-xs text-gray-500 font-semibold">
                  {selectedInvoiceItem.couple_name}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={downloadInvoicePdf}
                  className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-700 text-xs font-black"
                >
                  Download PDF
                </button>

                <button
                  type="button"
                  onClick={() => setIsInvoiceModalOpen(false)}
                  className="w-9 h-9 rounded-xl bg-gray-100 text-gray-600 font-black"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="overflow-y-auto bg-gray-100 p-3 md:p-6">
              <div
                ref={invoiceRef}
                className="relative mx-auto bg-white text-black overflow-hidden"
                style={{
                  width: "794px",
                  height: "1123px",
                  fontFamily: "Arial, sans-serif",
                }}
              >
                {/* TEMPLATE */}
                <img
                  src="/invoice-template.png"
                  alt="Invoice Template"
                  className="absolute inset-0 w-full h-full"
                />

                {/* CUSTOMER DETAILS */}
                <div className="absolute left-[80px] top-[183px] text-[15px] leading-[23px]">
                  <p>{selectedInvoiceItem.couple_name}</p>
                  <p>{selectedInvoiceItem.contact_no}</p>
                </div>

                {/* INVOICE NUMBER */}
                <div className="absolute right-[90px] top-[156px] text-[15px]">
                  {getInvoiceNumber(selectedInvoiceItem)}
                </div>

                {/* DATE */}
                <div className="absolute right-[90px] top-[176px] text-[15px]">
                  {getInvoiceIssueDate(selectedInvoiceItem)
                    ? moment(getInvoiceIssueDate(selectedInvoiceItem)).format(
                        "MMMM D, YYYY",
                      )
                    : "-"}
                </div>

                {/* DUE DATE */}
                <div className="absolute right-[90px] top-[195px] text-[15px]">
                  {selectedInvoiceItem.wedding_date
                    ? moment(selectedInvoiceItem.wedding_date)
                        .subtract(1, "day")
                        .format("MMMM D, YYYY")
                    : "-"}
                </div>

                {/* TABLE ROWS */}
                <div className="absolute left-[80px] top-[300px] w-[640px]">
                  {getInvoiceRows(selectedInvoiceItem).map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-[48px_1fr_54px_190px] h-[60px] text-[16px]"
                    >
                      <div className="flex items-center justify-center">
                        {idx + 1}
                      </div>

                      <div className="flex items-center px-5">
                        {row.description}
                      </div>

                      <div className="flex items-center justify-center">
                        {row.rate === "" ? "" : money(row.rate)}
                      </div>

                      <div className="flex items-center justify-center">
                        {row.total === "" ? "" : money(row.total)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* TOTAL AREA */}

                <div className="absolute right-[110px] top-[637px] w-[320px] text-[18px] leading-[35px]">
                  <div className="flex justify-between">
                    <span></span>
                    <span>
                      {money(
                        Number(selectedInvoiceItem.package_price || 0) +
                          Number(selectedInvoiceItem.transport_cost || 0),
                      )}
                    </span>
                  </div>

                  {Number(
                    getDiscountAmount(selectedInvoiceItem) +
                      getServiceDiscountRows(selectedInvoiceItem).reduce(
                        (sum, row) => sum + Number(row.total || 0),
                        0,
                      ),
                  ) > 0 ? (
                    <div className="flex justify-between">
                      <span>
                        {Number(selectedInvoiceItem.discount_rate || 0) > 0 &&
                        selectedInvoiceItem.discount_type === "percentage"
                          ? `${selectedInvoiceItem.discount_rate}%`
                          : ""}
                      </span>

                      <span>
                        {(() => {
                          const normalDiscountAmount =
                            getDiscountAmount(selectedInvoiceItem);

                          const serviceDiscountAmount = getServiceDiscountRows(
                            selectedInvoiceItem,
                          ).reduce(
                            (sum, row) => sum + Number(row.total || 0),
                            0,
                          );

                          const totalDiscountAmount =
                            normalDiscountAmount + serviceDiscountAmount;

                          return `(${money(totalDiscountAmount)})`;
                        })()}
                      </span>
                    </div>
                  ) : (
                    <div className="relative h-[35px]">
                      <div className="absolute -left-[185px] top-0 w-[310px] h-[35px] bg-white" />
                    </div>
                  )}

                  <div className="relative flex justify-between">
                    {/* Covers the static "Advance (Paid)" text in the PNG */}
                    <div
                      className="absolute bg-white flex items-center"
                      style={{
                        left: "-6px",
                        top: "0px",
                        width: "190px",
                        height: "35px",
                      }}
                    >
                      <span className="font-semibold">
                        {isInvoiceFullyPaid(selectedInvoiceItem) ||
                        getInvoiceTransactions(selectedInvoiceItem).length > 0
                          ? "Total Paid"
                          : "Advance (Paid)"}
                      </span>
                    </div>

                    <span></span>

                    <span>
                      ({invoiceMoney(getInvoiceTotalPaid(selectedInvoiceItem))})
                    </span>
                  </div>

                  <div className="mt-[30px] flex justify-between font-bold text-[20px]">
                    <span></span>

                    <span>
                      {invoiceMoney(
                        getInvoicePendingAmount(selectedInvoiceItem),
                      )}
                    </span>
                  </div>
                </div>
                {/* PAID IN FULL IMAGE SEAL */}
                {isInvoiceFullyPaid(selectedInvoiceItem) && (
                  <img
                    src="/paid-seal.png"
                    alt="Paid in full"
                    draggable={false}
                    className="absolute left-[105px] top-[630px] w-[155px] h-[155px] object-contain pointer-events-none select-none z-20"
                  />
                )}
                {/* REPLACE TEMPLATE EMAIL */}
                <div
                  className="absolute z-30 text-center"
                  style={{
                    left: "245px",
                    top: "1034px",
                    width: "310px",
                    height: "22px",
                    fontSize: "12px",
                    lineHeight: "22px",
                    backgroundColor: "#ffffff",
                    color: "#4b5563",
                  }}
                >
                  chathuweddingplanners@gmail.com
                </div>

                {/* REPLACE TEMPLATE WEBSITE */}
                <div
                  className="absolute z-30 text-center"
                  style={{
                    left: "245px",
                    top: "1092px",
                    width: "310px",
                    height: "22px",
                    fontSize: "12px",
                    lineHeight: "22px",
                    backgroundColor: "#ffffff",
                    color: "#4b5563",
                  }}
                >
                  www.chathuweddingplanners.com
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WHATSAPP PAYMENT REMINDER CONFIRMATION MODAL */}
      {whatsAppReminderModal.show && whatsAppReminderModal.customer && (
        <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeWhatsAppReminderModal}
          />

          <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-[2rem] bg-white shadow-2xl border border-emerald-100 animate-scale-in">
            <div className="px-5 py-4 bg-gradient-to-r from-emerald-50 to-green-50 border-b border-emerald-100">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-black text-emerald-950">
                    Send Payment Reminder
                  </h2>

                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    {whatsAppReminderModal.customer.couple_name}
                  </p>

                  <p className="mt-1 text-xs font-bold text-gray-500">
                    WhatsApp: +
                    {normalizeWhatsAppNumber(
                      whatsAppReminderModal.customer.contact_no,
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeWhatsAppReminderModal}
                  className="w-9 h-9 rounded-full bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-black uppercase tracking-wider text-gray-500">
                  Message Preview
                </p>

                <p className="text-xs font-black text-rose-600 text-right">
                  Pending: LKR{" "}
                  {Number(
                    whatsAppReminderModal.customer.pending_payment || 0,
                  ).toLocaleString("en-LK")}
                </p>
              </div>

              <textarea
                value={whatsAppReminderModal.message}
                onChange={(e) =>
                  setWhatsAppReminderModal((current) => ({
                    ...current,
                    message: e.target.value,
                  }))
                }
                rows={12}
                className="w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm leading-6 text-gray-800 outline-none focus:ring-2 focus:ring-emerald-300"
              />

              <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-200 p-3">
                <p className="text-xs font-bold text-amber-800">
                  Please confirm the contact number, pending balance and message
                  before opening WhatsApp.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={sendWhatsAppPaymentReminder}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 text-xs font-black"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path d="M12.04 2C6.52 2 2.04 6.48 2.04 12c0 1.76.46 3.48 1.34 5L2 22l5.14-1.35A9.94 9.94 0 0012.04 22C17.56 22 22 17.52 22 12S17.56 2 12.04 2zm0 18.18c-1.52 0-3-.41-4.29-1.18l-.31-.18-3.05.8.81-2.97-.2-.31A8.14 8.14 0 013.86 12c0-4.51 3.67-8.18 8.18-8.18 4.5 0 8.14 3.67 8.14 8.18s-3.64 8.18-8.14 8.18zm4.49-6.12c-.25-.12-1.46-.72-1.68-.8-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.96-.14.17-.29.19-.54.07-.24-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.45-1.35-1.69-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.47c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.16 1.73 2.65 4.2 3.71.59.25 1.04.4 1.4.52.59.19 1.13.16 1.55.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.08.14-1.18-.06-.1-.22-.16-.47-.28z" />
                  </svg>
                  Open WhatsApp
                </button>

                <button
                  type="button"
                  onClick={copyWhatsAppReminderMessage}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-3 text-xs font-black"
                >
                  📋 Copy Message
                </button>
              </div>

              <button
                type="button"
                onClick={closeWhatsAppReminderModal}
                className="mt-3 w-full rounded-xl border border-gray-200 bg-white hover:bg-gray-50 px-4 py-3 text-xs font-black text-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {isWeddingAlertModalOpen && (
        <div className="fixed inset-0 z-[999999] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="relative w-full max-w-lg bg-white/95 backdrop-blur-2xl rounded-[2rem] shadow-2xl border border-white/60 overflow-hidden animate-scale-in">
            <div className="absolute -top-20 -right-20 w-44 h-44 bg-rose-200/60 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-44 h-44 bg-fuchsia-200/60 rounded-full blur-3xl" />

            <div className="relative z-10 p-5 border-b border-rose-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-rose-700 flex items-center gap-2">
                  🔔 Wedding Alerts
                </h3>
                <p className="text-xs text-gray-500 font-semibold mt-1">
                  Upcoming confirmed weddings within 14 days
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsWeddingAlertModalOpen(false)}
                className="w-9 h-9 rounded-full bg-rose-50 text-rose-600 font-black hover:bg-rose-100 transition"
              >
                ✕
              </button>
            </div>

            <div className="relative z-10 max-h-[60vh] overflow-y-auto divide-y divide-rose-100">
              {upcomingWeddings.map((item) => {
                const daysLeft = getWeddingDaysLeft(item.wedding_date);

                return (
                  <div
                    key={item.id}
                    className="p-4 hover:bg-rose-50/60 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <button
                          type="button"
                          onClick={() => openCustomerInDashboard(item)}
                          className="font-black text-gray-900 text-sm text-left
             cursor-pointer hover:text-fuchsia-700
             hover:underline underline-offset-4 transition-colors"
                          title="Click to view wedding record"
                        >
                          {item.couple_name}
                        </button>

                        <div className="mt-1 space-y-1 text-xs text-gray-600 font-semibold">
                          <div>
                            📅{" "}
                            {moment(item.wedding_date).format("MMMM D, YYYY")}
                          </div>
                          <div>🏨 {item.hotel || "Venue not added"}</div>
                          <div>
                            💐 {item.service_type || "Service type not added"}
                          </div>
                          <div>📞 {item.contact_no || "Contact not added"}</div>
                        </div>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-black shrink-0 ${
                          daysLeft <= 3
                            ? "bg-red-600 text-white animate-pulse"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {daysLeft === 0
                          ? "TODAY"
                          : daysLeft === 1
                            ? "1 DAY LEFT"
                            : `${daysLeft} DAYS LEFT`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {statusPopup.show && (
        <div className="fixed inset-0 z-[999999] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="relative w-full max-w-md bg-white/90 backdrop-blur-2xl rounded-[2rem] shadow-2xl border border-white/50 p-6 text-center animate-scale-in overflow-hidden">
            <div className="absolute -top-16 -right-16 w-36 h-36 bg-fuchsia-200/60 rounded-full blur-3xl" />
            <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-emerald-200/60 rounded-full blur-3xl" />

            <div className="relative z-10">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-white shadow-xl flex items-center justify-center text-3xl mb-4">
                {statusPopup.status === "Completed"
                  ? "✨"
                  : statusPopup.status === "Confirmed"
                    ? "💍"
                    : "📋"}
              </div>

              <h3 className="text-xl font-black text-gray-900">
                {statusPopup.status}
              </h3>

              <p className="text-sm font-semibold text-gray-600 mt-3 leading-relaxed whitespace-pre-line">
                {statusPopup.message}
              </p>

              <button
                type="button"
                onClick={() =>
                  setStatusPopup({
                    show: false,
                    status: "",
                    message: "",
                  })
                }
                className="mt-6 px-6 py-3 rounded-2xl bg-fuchsia-300 hover:bg-fuchsia-400 text-black font-black shadow-lg hover:scale-105 active:scale-95 transition"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MASTER CONTROL SHEET SUMMARY POPUP */}
      {isLoggedIn &&
        activePage === "masterControl" &&
        masterSummaryPopup.show && (
          <div className="fixed inset-0 z-[999999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-fuchsia-100 flex flex-col overflow-hidden">
              {/* HEADER */}
              <div className="p-5 border-b border-fuchsia-100 bg-fuchsia-50">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-fuchsia-800">
                      📋 Wedding Planning Summary
                    </h3>

                    <p className="text-sm font-bold text-gray-600 mt-1">
                      {masterSummaryPopup.customerName}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label="Close summary"
                    onClick={() =>
                      setMasterSummaryPopup({
                        show: false,
                        customerName: "",
                        message: "",
                      })
                    }
                    className="w-9 h-9 rounded-full bg-white text-gray-500 hover:bg-rose-100 hover:text-rose-600 transition cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* MESSAGE PREVIEW */}
              <div className="flex-1 min-h-0 overflow-y-auto p-5">
                <p className="text-xs font-semibold text-gray-500 mb-3">
                  Review or edit the generated summary before sharing it with
                  the couple via WhatsApp.
                </p>

                <textarea
                  aria-label="Wedding planning summary message"
                  value={masterSummaryPopup.message}
                  onChange={(e) =>
                    setMasterSummaryPopup((current) => ({
                      ...current,
                      message: e.target.value,
                    }))
                  }
                  className="w-full min-h-[350px] p-4 rounded-2xl border border-fuchsia-100 bg-gray-50 text-sm text-gray-800 leading-relaxed outline-none focus:ring-2 focus:ring-fuchsia-200 resize-y"
                />

                <p className="text-[11px] text-gray-400 mt-2">
                  WhatsApp-compatible formatting is included.
                </p>
              </div>

              {/* ACTION BUTTONS */}
              <div className="p-5 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
                {/* CLOSE BUTTON */}
                <button
                  type="button"
                  onClick={() =>
                    setMasterSummaryPopup({
                      show: false,
                      customerName: "",
                      message: "",
                    })
                  }
                  className="flex-1 px-5 py-3 rounded-2xl bg-gray-100 text-gray-700 text-sm font-black hover:bg-gray-200 transition cursor-pointer"
                >
                  Close
                </button>

                {/* COPY MESSAGE BUTTON */}
                <button
                  type="button"
                  disabled={!masterSummaryPopup.message.trim()}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        masterSummaryPopup.message,
                      );

                      triggerNotification(
                        "Wedding summary copied successfully!",
                        "success",
                      );
                    } catch (error) {
                      console.error("Failed to copy wedding summary:", error);

                      triggerNotification(
                        "Unable to copy. Please select and copy the message manually.",
                        "delete",
                      );
                    }
                  }}
                  className="flex-1 px-5 py-3 rounded-2xl bg-emerald-600 text-white text-sm font-black shadow-lg hover:bg-emerald-700 active:scale-95 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  📋 Copy Message
                </button>
              </div>
            </div>
          </div>
        )}

      {/* CUSTOMER BOOKING MESSAGE POPUP */}
      {bookingMessagePopup.show && (
        <div className="fixed inset-0 z-[999999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-fuchsia-100 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-fuchsia-100 bg-fuchsia-50">
              <h3 className="text-lg font-black text-fuchsia-800">
                💌 Booking Confirmation Message
              </h3>

              <p className="text-xs font-semibold text-gray-500 mt-1">
                {bookingMessagePopup.customerName}
              </p>
            </div>

            {/* Generated message */}
            <div className="flex-1 min-h-0 overflow-y-auto p-5">
              <textarea
                value={bookingMessagePopup.message}
                onChange={(e) =>
                  setBookingMessagePopup((current) => ({
                    ...current,
                    message: e.target.value,
                  }))
                }
                className="w-full min-h-[350px] p-4 rounded-2xl border border-fuchsia-100 bg-gray-50 text-sm text-gray-800 leading-relaxed outline-none focus:ring-2 focus:ring-fuchsia-200 resize-y"
              />
            </div>

            {/* Action buttons */}
            <div className="p-5 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() =>
                  setBookingMessagePopup({
                    show: false,
                    customerName: "",
                    message: "",
                  })
                }
                className="flex-1 px-5 py-3 rounded-2xl bg-gray-100 text-gray-700 text-sm font-black hover:bg-gray-200 transition"
              >
                Close
              </button>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      bookingMessagePopup.message,
                    );

                    triggerNotification(
                      "Booking message copied successfully!",
                      "success",
                    );
                  } catch (error) {
                    console.error("Failed to copy message:", error);

                    triggerNotification(
                      "Unable to copy message. Please try again.",
                      "delete",
                    );
                  }
                }}
                className="flex-1 px-5 py-3 rounded-2xl bg-fuchsia-600 text-white text-sm font-black shadow-lg hover:bg-fuchsia-700 active:scale-95 transition"
              >
                📋 Copy Message
              </button>
            </div>
          </div>
        </div>
      )}

      {isVendorModalOpen && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-md flex items-end md:items-center justify-center z-[999999] md:p-4">
          <div className="relative z-[1000000] bg-white w-full md:max-w-3xl md:rounded-3xl rounded-t-[2rem] shadow-2xl border border-gray-100 h-[92vh] md:h-auto md:max-h-[92vh] overflow-hidden flex flex-col animate-scale-in">
            <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-xl border-b px-4 md:px-6 py-4">
              <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-3 md:hidden" />
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-gray-900">
                  {vendorForm.id ? "Edit Vendor" : "Add Vendor"}
                </h2>

                <button
                  type="button"
                  onClick={() => setIsVendorModalOpen(false)}
                  className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            <form
              onSubmit={handleVendorSubmit}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto px-4 py-5 md:p-6 space-y-5 pb-32">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={vendorForm.name}
                    onChange={handleVendorChange}
                    className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-fuchsia-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Service
                  </label>
                  <input
                    type="text"
                    name="service"
                    value={vendorForm.service}
                    onChange={handleVendorChange}
                    className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-fuchsia-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    name="contact_number"
                    value={vendorForm.contact_number}
                    onChange={handleVendorChange}
                    className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-fuchsia-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={vendorForm.location}
                    onChange={handleVendorChange}
                    className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-fuchsia-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Remarks
                  </label>
                  <textarea
                    name="remarks"
                    rows="3"
                    value={vendorForm.remarks}
                    onChange={handleVendorChange}
                    className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-fuchsia-300"
                  />
                </div>
              </div>

              <div className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-xl border-t p-4 flex gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.08)]">
                <button
                  type="button"
                  onClick={() => setIsVendorModalOpen(false)}
                  className="flex-1 py-3.5 rounded-2xl border text-gray-600 font-bold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 py-3.5 rounded-2xl bg-fuchsia-300 hover:bg-fuchsia-400 text-black font-black"
                >
                  {vendorForm.id ? "Update Vendor" : "Save Vendor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isCommissionModalOpen && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-md flex items-end md:items-center justify-center z-[999999] md:p-4">
          <div className="relative z-[1000000] bg-white w-full md:max-w-3xl md:rounded-3xl rounded-t-[2rem] shadow-2xl border border-gray-100 h-[92vh] md:h-auto md:max-h-[92vh] overflow-hidden flex flex-col animate-scale-in">
            <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-xl border-b px-4 md:px-6 py-4">
              <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-3 md:hidden" />

              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-gray-900">
                  {commissionForm.id
                    ? "Edit Vendor Commission"
                    : "Add Vendor Commission"}
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    setIsCommissionModalOpen(false);
                    setVendorNameSearch("");
                    setIsVendorNameDropdownOpen(false);
                  }}
                  className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            <form
              onSubmit={handleCommissionSubmit}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto px-4 py-5 md:p-6 space-y-5 pb-32">
                <div className="relative">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Vendor Name
                  </label>

                  <input
                    type="text"
                    value={vendorNameSearch || commissionForm.vendor_name}
                    onFocus={() => setIsVendorNameDropdownOpen(true)}
                    onChange={(e) => {
                      setVendorNameSearch(e.target.value);
                      setIsVendorNameDropdownOpen(true);
                    }}
                    placeholder="Search vendor name"
                    className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-300"
                  />

                  {isVendorNameDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-2 z-[999999] bg-white border border-gray-100 rounded-2xl shadow-xl max-h-56 overflow-y-auto p-2">
                      {vendors
                        .filter((vendor) =>
                          vendor.name
                            ?.toLowerCase()
                            .startsWith((vendorNameSearch || "").toLowerCase()),
                        )
                        .slice(0, 10)
                        .map((vendor) => (
                          <button
                            key={vendor.id}
                            type="button"
                            onClick={() => {
                              setCommissionForm({
                                ...commissionForm,
                                vendor_id: vendor.id,
                                vendor_name: vendor.name,
                                service: vendor.service || "",
                              });
                              setVendorNameSearch(vendor.name);
                              setIsVendorNameDropdownOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-sm font-semibold text-gray-700"
                          >
                            {vendor.name}
                            <span className="block text-[10px] text-gray-400">
                              {vendor.service || "No service"} ·{" "}
                              {vendor.contact_number || "No contact"}
                            </span>
                          </button>
                        ))}

                      {vendors.filter((vendor) =>
                        vendor.name
                          ?.toLowerCase()
                          .startsWith((vendorNameSearch || "").toLowerCase()),
                      ).length === 0 && (
                        <div className="px-3 py-2 text-sm text-gray-400 font-semibold">
                          No vendor found
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="relative">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Confirmed Couple
                  </label>

                  <input
                    type="text"
                    value={customerNameSearch || commissionForm.customer_name}
                    onFocus={() => setIsCustomerNameDropdownOpen(true)}
                    onChange={(e) => {
                      setCustomerNameSearch(e.target.value);
                      setIsCustomerNameDropdownOpen(true);
                    }}
                    placeholder="Search confirmed couple"
                    className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-300"
                  />

                  {isCustomerNameDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-2 z-[999999] bg-white border border-gray-100 rounded-2xl shadow-xl max-h-56 overflow-y-auto p-2">
                      {data
                        .filter(
                          (item) =>
                            item.status === "Confirmed" &&
                            item.couple_name
                              ?.toLowerCase()
                              .startsWith(
                                (customerNameSearch || "").toLowerCase(),
                              ),
                        )
                        .map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setCommissionForm({
                                ...commissionForm,
                                customer_name: item.couple_name,
                              });
                              setCustomerNameSearch(item.couple_name);
                              setIsCustomerNameDropdownOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-sm font-semibold text-gray-700"
                          >
                            {item.couple_name}
                            <span className="block text-[10px] text-gray-400">
                              {item.wedding_date || "No wedding date"} ·{" "}
                              {item.hotel || "No venue"}
                            </span>
                          </button>
                        ))}

                      {data.filter(
                        (item) =>
                          item.status === "Confirmed" &&
                          item.couple_name
                            ?.toLowerCase()
                            .startsWith(
                              (customerNameSearch || "").toLowerCase(),
                            ),
                      ).length === 0 && (
                        <div className="px-3 py-2 text-sm text-gray-400 font-semibold">
                          No confirmed couple found
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <input
                  type="text"
                  name="service"
                  value={commissionForm.service}
                  onChange={handleCommissionChange}
                  placeholder="Service"
                  className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-300"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-emerald-50/60 border border-emerald-100 rounded-2xl p-3">
                  <input
                    type="number"
                    name="vendor_package_price"
                    value={commissionForm.vendor_package_price}
                    onChange={handleCommissionChange}
                    placeholder="Vendor package price"
                    className="w-full p-3 border rounded-xl outline-none"
                  />

                  <div className="flex">
                    <input
                      type="number"
                      name="commission_value"
                      value={commissionForm.commission_value}
                      onChange={handleCommissionChange}
                      placeholder="Commission"
                      className="w-full p-3 border rounded-l-xl outline-none"
                    />

                    <select
                      name="commission_type"
                      value={commissionForm.commission_type}
                      onChange={handleCommissionChange}
                      className="w-[72px] p-3 border rounded-r-xl bg-emerald-50 text-emerald-800 font-black outline-none"
                    >
                      <option value="percentage">%</option>
                      <option value="fixed">LKR</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 rounded-2xl bg-white p-3 border border-emerald-100">
                    <p className="text-[10px] uppercase font-black text-gray-400">
                      Commission Amount
                    </p>
                    <p className="text-xl font-black text-emerald-700">
                      LKR{" "}
                      {Number(
                        commissionForm.commission_amount || 0,
                      ).toLocaleString("en-LK")}
                    </p>
                  </div>
                </div>

                <textarea
                  name="remarks"
                  rows="3"
                  value={commissionForm.remarks}
                  onChange={handleCommissionChange}
                  placeholder="Remarks"
                  className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-300"
                />
              </div>

              <div className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-xl border-t p-4 flex gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.08)]">
                <button
                  type="button"
                  onClick={() => {
                    setIsCommissionModalOpen(false);
                    setVendorNameSearch("");
                    setIsVendorNameDropdownOpen(false);
                  }}
                  className="flex-1 py-3.5 rounded-2xl border text-gray-600 font-bold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black"
                >
                  {commissionForm.id ? "Update Commission" : "Save Commission"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteModal.show && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl text-center space-y-4 border border-rose-100">
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto text-3xl font-bold relative ${
                deleteModal.type === "soft"
                  ? "bg-amber-50 text-amber-600"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              <span className="animate-ping absolute inline-flex h-full w-full rounded-2xl bg-current opacity-10" />
              {deleteModal.type === "soft" ? "📁" : "⚠️"}
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-gray-900 tracking-wide">
                {deleteModal.type === "soft"
                  ? "Move to Deleted Records?"
                  : deleteModal.type === "all"
                    ? "Empty Entire Trash Bin?"
                    : deleteModal.type === "vendor"
                      ? "Delete Vendor?"
                      : "Confirm Permanent Deletion"}
              </h3>
              <p className="text-sm text-gray-500 mt-2 px-2 leading-relaxed">
                {deleteModal.type === "soft" && (
                  <>
                    Are you sure you want to remove{" "}
                    <strong>"{deleteModal.name}"</strong> from your tracking
                    screens? You can restore them anytime from the Deleted
                    Records tab.
                  </>
                )}
                {deleteModal.type === "permanent" && (
                  <>
                    This will permanently scrub the database files for{" "}
                    <strong>"{deleteModal.name}"</strong>. This action is
                    irreversible.
                  </>
                )}
                {deleteModal.type === "all" && (
                  <>
                    This will instantly wipe and erase{" "}
                    <strong>all {deletedRecords.length} files</strong> inside
                    your trash database list completely. This cannot be undone.
                  </>
                )}
              </p>
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={() =>
                  setDeleteModal({
                    show: false,
                    id: null,
                    name: "",
                    type: "soft",
                  })
                }
                className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs tracking-wider uppercase transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteAction}
                className={`px-6 py-2.5 text-white font-black rounded-xl text-xs tracking-wider uppercase shadow-lg transition ${
                  deleteModal.type === "soft"
                    ? "bg-amber-600 shadow-amber-100 hover:bg-amber-700"
                    : "bg-rose-600 shadow-rose-100 hover:bg-rose-700"
                }`}
              >
                {deleteModal.type === "soft"
                  ? "Yes, Move to Trash"
                  : deleteModal.type === "all"
                    ? "Yes, Purge Everything"
                    : deleteModal.type === "vendor"
                      ? "Yes, Delete Vendor"
                      : "Yes, Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
      {selectedRemark && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <div className="relative z-[1000000] bg-white rounded-2xl w-full max-w-sm p-5 shadow-2xl border border-gray-100">
            <h3 className="text-base font-bold text-gray-900 mb-3">Remarks</h3>

            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {selectedRemark}
            </p>

            <div className="flex justify-end mt-5">
              <button
                type="button"
                onClick={() => setSelectedRemark(null)}
                className="px-4 py-2 rounded-xl bg-fuchsia-200 text-white text-sm font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {/* DYNAMIC CONFIRMATION DIALOG MODAL */}

      {isCalendarOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="relative z-[1000000] bg-white rounded-2xl w-full max-w-6xl h-[92vh] p-3 md:p-5 shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Wedding Inquiry Calendar
                </h2>
                <p className="text-xs text-gray-500">
                  Showing inquiries with wedding dates only
                </p>
              </div>

              <button
                onClick={() => setIsCalendarOpen(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-bold text-gray-700"
              >
                Close
              </button>
            </div>

            <div className="flex-1 min-h-[520px] md:min-h-0 rounded-2xl overflow-auto border border-gray-100 shadow-inner bg-white p-2 md:p-3 calendar-premium">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
                <div className="bg-gradient-to-r from-emerald-50 to-white border border-emerald-100 rounded-2xl p-4 mb-4 shadow-sm">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-black text-emerald-800 uppercase tracking-wider">
                        Calendar Navigator
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        Jump quickly to future wedding enquiry dates.
                      </p>
                    </div>

                    <div className="flex flex-col md:flex-row gap-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">
                          Date Picker
                        </label>
                        <input
                          type="date"
                          value={moment(calendarDate).format("YYYY-MM-DD")}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (!value) return;

                            const selectedDate = moment(
                              value,
                              "YYYY-MM-DD",
                              true,
                            );

                            if (selectedDate.isValid()) {
                              setCalendarDate(selectedDate.toDate());
                              setManualCalendarDate(
                                selectedDate.format("YYYY-MM-DD"),
                              );
                            }
                          }}
                          className="w-full md:w-44 p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">
                          Type Date Manually
                        </label>
                        <input
                          type="text"
                          placeholder="YYYY-MM-DD"
                          value={manualCalendarDate}
                          onChange={(e) =>
                            setManualCalendarDate(e.target.value)
                          }
                          className="w-full md:w-44 p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-fuchsia-300 bg-white"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const selectedDate = moment(
                            manualCalendarDate,
                            "YYYY-MM-DD",
                            true,
                          );

                          if (selectedDate.isValid()) {
                            setCalendarDate(selectedDate.toDate());
                          } else {
                            triggerNotification(
                              "Please enter date as YYYY-MM-DD",
                              "delete",
                            );
                          }
                        }}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-black hover:bg-emerald-700 transition"
                      >
                        Go
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const today = new Date();
                          setCalendarDate(today);
                          setManualCalendarDate(
                            moment(today).format("YYYY-MM-DD"),
                          );
                        }}
                        className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-black hover:bg-gray-200 transition"
                      >
                        Today
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setCalendarDate(new Date())}
                  className="px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-bold hover:bg-emerald-100 transition"
                >
                  Today
                </button>
              </div>
              <Calendar
                localizer={localizer}
                events={calendarEvents}
                startAccessor="start"
                endAccessor="end"
                titleAccessor="title"
                views={["month", "week", "day", "agenda"]}
                defaultView="month"
                date={
                  calendarDate instanceof Date && !isNaN(calendarDate)
                    ? calendarDate
                    : new Date()
                }
                onNavigate={(date) => {
                  if (date instanceof Date && !isNaN(date)) {
                    setCalendarDate(date);
                  }
                }}
                selectable
                onSelectSlot={(slotInfo) => {
                  const selectedDate = moment(slotInfo.start).format(
                    "YYYY-MM-DD",
                  );

                  setFormData({
                    id: null,
                    couple_name: "",
                    wedding_date: selectedDate,
                    hotel: "",
                    service_type: [],
                    wedding_type: "One day",
                    guest_count: "",
                    contact_no: "",
                    bridesmaid_option: "",
                    package_price: 0,
                    discount_rate: 0,
                    agreed_price: 0,
                    advance_paid: 0,
                    status: "Inquiry",
                    remarks: "",
                    country: "Local",
                  });
                  localStorage.setItem(DRAFT_KEY, JSON.stringify(updatedForm));

                  setIsModalOpen(true);
                }}
                popup
                style={{ height: "520px", minWidth: "720px" }}
                onSelectEvent={(event) => {
                  setSelectedCalendarEvent(event.resource);
                }}
              />
            </div>
            {selectedCalendarEvent && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
                <div className="relative z-[1000000] bg-white rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 overflow-hidden">
                  <div className="bg-emerald-700 px-5 py-4 text-white">
                    <h2 className="text-xl font-bold">
                      {selectedCalendarEvent.couple_name}
                    </h2>
                    {selectedCalendarEvent.wedding_type === "Two days" && (
                      <span className="inline-flex mt-2 rounded-full bg-purple-100 px-3 py-1 text-[10px] font-black text-purple-700">
                        DAY {selectedCalendarEvent.calendar_day || 1}
                      </span>
                    )}
                    {(selectedCalendarEvent.calendar_function_time ||
                      selectedCalendarEvent.function_time) && (
                      <p className="text-xs font-bold text-gray-800">
                        {selectedCalendarEvent.calendar_function_time ||
                          selectedCalendarEvent.function_time}
                      </p>
                    )}

                    <p className="text-emerald-100 text-sm mt-1">
                      Wedding Details
                    </p>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-400 font-semibold">
                          Wedding Date
                        </p>

                        <p className="font-semibold text-gray-800">
                          {selectedCalendarEvent.calendar_date ||
                            selectedCalendarEvent.wedding_date ||
                            "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400 font-semibold">
                          Guest Count
                        </p>

                        <p className="font-semibold text-gray-800">
                          {selectedCalendarEvent.calendar_guest_count ??
                            selectedCalendarEvent.guest_count ??
                            "-"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400 font-semibold">
                        Hotel
                      </p>

                      <p className="font-semibold text-gray-800">
                        {selectedCalendarEvent.calendar_hotel ||
                          selectedCalendarEvent.hotel ||
                          "-"}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-400 font-semibold">
                          Service Type
                        </p>

                        <p className="font-semibold text-gray-800">
                          {selectedCalendarEvent.calendar_service_type ||
                            selectedCalendarEvent.service_type ||
                            "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400 font-semibold">
                          Wedding Type
                        </p>

                        <p className="font-semibold text-gray-800">
                          {selectedCalendarEvent.wedding_type || "-"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400 font-semibold">
                        Contact Number
                      </p>

                      <p className="font-semibold text-gray-800">
                        {selectedCalendarEvent.contact_no || "-"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400 font-semibold">
                        Status
                      </p>

                      <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 mt-1">
                        {selectedCalendarEvent.status || "-"}
                      </span>
                    </div>
                  </div>

                  <div className="border-t p-4 flex justify-end">
                    <button
                      onClick={() => setSelectedCalendarEvent(null)}
                      className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* GLOBAL LOADING OVERLAY - ABOVE ALL MODALS */}
      {isAppBusy && (
        <div className="fixed inset-0 z-[2147483647] bg-black/20 backdrop-blur-[2px] flex items-center justify-center">
          <div className="bg-white rounded-3xl shadow-2xl border border-white/60 px-8 py-7 flex flex-col items-center min-w-[220px]">
            <div className="w-10 h-10 border-4 border-fuchsia-100 border-t-fuchsia-700 rounded-full animate-spin" />

            <p className="mt-4 text-sm font-black text-fuchsia-950">
              Saving Changes...
            </p>

            <p className="mt-1 text-xs font-semibold text-gray-400">
              Please wait
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
