import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { CalendarX2, MessageSquare } from "lucide-react";
import { initiateChat } from "../../server/ChatApi";
import { getReceivedRequests, updateRequestStatus, confirmReturn, reportIssue } from "../../server/ProductsApi";
import { getImageUrl } from "../../config";
import { formatMoney } from "../../utils/product";
import PageHeader, { PROFILE_PARENT } from "../PageHeader";
import EmptyState from "../Products/EmptyState";
import StatusBadge from "../StatusBadge";

const TABS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Waiting" },
  { id: "accepted", label: "Accepted" },
  { id: "rejected", label: "Declined" },
];

const OWNER_SHARE = 0.9;

const formatDay = (value) =>
  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const formatMoment = (value) =>
  new Date(value).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

const getStatus = ({ request_status, payment_status, dispute_status }) => {
  if (request_status === "pending") return { tone: "amber", label: "Waiting for your answer" };
  if (request_status === "rejected") return { tone: "red", label: "Declined" };
  if (request_status !== "accepted") return { tone: "gray", label: "Cancelled" };
  if (dispute_status === "pending") return { tone: "red", label: "Issue reported" };
  if (payment_status === "held_in_escrow") return { tone: "violet", label: "Paid, in escrow" };
  if (payment_status === "released_to_lessor") return { tone: "green", label: "Completed" };
  return { tone: "amber", label: "Accepted, waiting for payment" };
};

const BookingRequests = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [stats, setStats] = useState({ pending: 0, earnings: 0 });

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await getReceivedRequests();
      setRequests(data);
      
      // Calculate stats
      const pendingCount = data.filter(r => r.request_status === "pending").length;
      const totalEarnings = data
        .filter(r => r.payment_status === "released_to_lessor")
        .reduce((sum, r) => sum + (r.total_price - r.deposit_paid) * OWNER_SHARE, 0);
      
      setStats({ pending: pendingCount, earnings: totalEarnings });
    } catch (error) {
      console.error("Error fetching requests:", error);
      toast.error("Failed to load booking requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    if (activeTab === "all") {
      setFilteredRequests(requests);
    } else {
      setFilteredRequests(requests.filter((r) => r.request_status === activeTab));
    }
  }, [activeTab, requests]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateRequestStatus(id, status);
      toast.success(`Request ${status === 'accepted' ? 'accepted' : 'declined'}`);
      fetchRequests(); // Refresh the list
    } catch (error) {
      toast.error(error.message || "Failed to update request");
    }
  };

  const handleConfirmReturn = async (rentalId) => {
    try {
      await confirmReturn(rentalId);
      toast.success("Return confirmed! Funds released successfully.");
      fetchRequests();
    } catch (error) {
      toast.error(error.message || "Failed to confirm return");
    }
  };

  const handleReportIssue = async (rentalId) => {
    // --- Build the SweetAlert2 HTML content ---
    const { value: formResult, isDismissed } = await Swal.fire({
      title: "<span style='font-size:20px;font-weight:800;color:#050F2A'>Report an Issue</span>",
      html: `
        <style>
          .swal2-issue-body { text-align: left; }
          .swal2-issue-label {
            display: block;
            font-size: 12px;
            font-weight: 700;
            color: #526077;
                        margin-bottom: 6px;
          }
          #issue-reason {
            width: 100%;
            min-height: 110px;
            padding: 12px 14px;
            border: 1.5px solid #e5e7eb;
            border-radius: 12px;
            font-size: 14px;
            color: #050F2A;
            resize: vertical;
            outline: none;
            font-family: inherit;
            transition: border-color .2s;
            box-sizing: border-box;
          }
          #issue-reason:focus { border-color: #050F2A; }
          .swal2-upload-zone {
            margin-top: 16px;
            border: 2px dashed #e5e7eb;
            border-radius: 14px;
            padding: 18px 14px;
            cursor: pointer;
            transition: border-color .2s, background .2s;
            text-align: center;
          }
          .swal2-upload-zone:hover { border-color: #050F2A; background: #f9fafb; }
          .swal2-upload-icon { font-size: 28px; margin-bottom: 6px; }
          .swal2-upload-text { font-size: 13px; color: #526077; font-weight: 500; }
          .swal2-upload-text strong { color: #050F2A; }
          #issue-images-input { display: none; }
          .swal2-img-preview-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 8px;
            margin-top: 14px;
          }
          .swal2-img-thumb {
            position: relative;
            border-radius: 10px;
            overflow: hidden;
            aspect-ratio: 1;
            background: #f3f4f6;
          }
          .swal2-img-thumb img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
          .swal2-img-thumb .remove-btn {
            position: absolute;
            top: 4px;
            right: 4px;
            width: 20px;
            height: 20px;
            background: rgba(0,0,0,0.55);
            color: #fff;
            border: none;
            border-radius: 50%;
            font-size: 11px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            line-height: 1;
          }
          .swal2-limit-note {
            margin-top: 8px;
            font-size: 11px;
            color: #526077;
            text-align: right;
          }
        </style>
        <div class="swal2-issue-body">
          <label class="swal2-issue-label">Describe the issue *</label>
          <textarea id="issue-reason" placeholder="e.g. Item returned with scratches on the body, missing strap..."></textarea>

          <div class="swal2-upload-zone" id="upload-zone">
            <div class="swal2-upload-icon"></div>
            <p class="swal2-upload-text"><strong>Click to add photos</strong> or drag &amp; drop</p>
            <p class="swal2-upload-text">PNG, JPG, WEBP &mdash; max 4 photos, 5 MB each</p>
            <input type="file" id="issue-images-input" accept="image/*" multiple />
          </div>

          <div class="swal2-img-preview-grid" id="img-preview-grid"></div>
          <p class="swal2-limit-note" id="img-count-note">0 / 4 photos</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Submit Report",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#050F2A",
      cancelButtonColor: "#526077",
      width: 540,
      customClass: { popup: "swal2-issue-popup" },
      focusConfirm: false,
      didOpen: () => {
        const zone = document.getElementById("upload-zone");
        const input = document.getElementById("issue-images-input");
        const grid = document.getElementById("img-preview-grid");
        const note = document.getElementById("img-count-note");
        let files = [];

        const renderPreviews = () => {
          grid.innerHTML = "";
          note.textContent = `${files.length} / 4 photos`;
          files.forEach((file, idx) => {
            const url = URL.createObjectURL(file);
            const thumb = document.createElement("div");
            thumb.className = "swal2-img-thumb";
            thumb.innerHTML = `
              <img src="${url}" alt="preview" />
              <button class="remove-btn" data-idx="${idx}">&times;</button>
            `;
            thumb.querySelector(".remove-btn").addEventListener("click", (e) => {
              e.stopPropagation();
              files.splice(idx, 1);
              // Store updated list on zone for preConfirm access
              zone._files = files;
              renderPreviews();
            });
            grid.appendChild(thumb);
          });
          zone._files = files;
        };

        zone.addEventListener("click", () => input.click());

        zone.addEventListener("dragover", (e) => {
          e.preventDefault();
          zone.style.borderColor = "#050F2A";
          zone.style.background = "#f9fafb";
        });
        zone.addEventListener("dragleave", () => {
          zone.style.borderColor = "";
          zone.style.background = "";
        });
        zone.addEventListener("drop", (e) => {
          e.preventDefault();
          zone.style.borderColor = "";
          zone.style.background = "";
          const dropped = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/"));
          const remaining = 4 - files.length;
          files = [...files, ...dropped.slice(0, remaining)];
          renderPreviews();
        });

        input.addEventListener("change", () => {
          const selected = Array.from(input.files).filter(f => f.type.startsWith("image/"));
          const remaining = 4 - files.length;
          files = [...files, ...selected.slice(0, remaining)];
          input.value = "";
          renderPreviews();
        });
      },
      preConfirm: () => {
        const reason = document.getElementById("issue-reason")?.value?.trim();
        const zone = document.getElementById("upload-zone");
        const files = zone?._files || [];
        if (!reason) {
          Swal.showValidationMessage("Please describe the issue before submitting.");
          return false;
        }
        return { reason, files };
      },
    });

    if (isDismissed || !formResult) return;

    const { reason, files } = formResult;

    try {
      await reportIssue(rentalId, reason, files);
      Swal.fire({
        icon: "success",
        title: "<span style='font-size:18px;font-weight:800;color:#050F2A'>Issue reported</span>",
        html: "<p style='font-size:14px;color:#526077'>Your rental fee has been released. The security deposit is held pending admin review.</p>",
        confirmButtonColor: "#050F2A",
        confirmButtonText: "Got it",
        width: 440,
      });
      fetchRequests();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "<span style='font-size:18px;font-weight:800;color:#B91C1C'>Failed to Report</span>",
        html: `<p style='font-size:14px;color:#526077'>${error.message || "Something went wrong. Please try again."}</p>`,
        confirmButtonColor: "#B91C1C",
        confirmButtonText: "Close",
        width: 440,
      });
    }
  };

  const handleMessage = async (request) => {
    try {
      const { conversationId } = await initiateChat({
        receiver_id: request.buyer_id,
        product_id: request.product_id,
      });
      navigate("/chat", {
        state: { conversationId, receiverId: request.buyer_id, productId: request.product_id },
      });
    } catch {
      toast.error("Failed to open the chat");
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <div className="page py-8">
        <PageHeader title="Booking requests" text="People who want to rent your items." parent={PROFILE_PARENT}>
          <dl className="flex gap-3">
            {[
              ["Waiting for you", stats.pending],
              ["Earned after fees", formatMoney(stats.earnings)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-line bg-white px-5 py-3">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="text-xl font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </PageHeader>

        <div role="group" aria-label="Filter requests" className="mb-6 flex flex-wrap gap-2">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`h-11 border px-5 text-sm font-medium ${
                activeTab === id ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-violet"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && requests.length === 0 ? (
          <p className="py-16 text-center text-muted">Loading requests...</p>
        ) : filteredRequests.length === 0 ? (
          <EmptyState
            icon={CalendarX2}
            title="No requests here"
            text="When someone asks to rent one of your items, it shows up on this page."
          />
        ) : (
          <ul className="space-y-4">
            {filteredRequests.map((request) => {
              const status = getStatus(request);
              const canClose =
                request.payment_status === "held_in_escrow" && request.delivery_status === "confirmed";
              return (
                <li
                  key={request.id}
                  className="grid items-center gap-x-6 gap-y-4 rounded-2xl border border-line bg-white p-5 lg:grid-cols-[minmax(0,1fr)_11rem_9rem_19rem]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <img
                      src={getImageUrl(request.primary_image)}
                      alt=""
                      className="h-20 w-20 shrink-0 rounded-lg border border-line object-contain p-1"
                    />
                    <div className="min-w-0">
                      <h2 className="font-semibold">{request.product_name}</h2>
                      <p className="mb-2 text-sm text-muted">
                        <bdi>{request.buyer_name}</bdi>, asked {formatDay(request.created_at)}
                      </p>
                      <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                    </div>
                  </div>
                  <p className="text-sm">
                    <span className="block text-muted">From {formatMoment(request.start_datetime)}</span>
                    <span className="block text-muted">to {formatMoment(request.end_datetime)}</span>
                  </p>
                  <p>
                    <span className="block text-lg font-bold">{formatMoney(request.total_price)}</span>
                    <span className="block text-sm text-muted">with the deposit</span>
                  </p>
                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    <button
                      type="button"
                      aria-label={`Message ${request.buyer_name}`}
                      onClick={() => handleMessage(request)}
                      className="flex h-11 w-11 items-center justify-center border border-line hover:border-violet"
                    >
                      <MessageSquare size={18} aria-hidden="true" />
                    </button>
                    {request.request_status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(request.id, "rejected")}
                          className="h-11 border border-line px-5 text-sm font-semibold hover:border-red-600 hover:text-red-700"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(request.id, "accepted")}
                          className="h-11 bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-soft"
                        >
                          Accept
                        </button>
                      </>
                    )}
                    {canClose && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleReportIssue(request.rental_id)}
                          className="h-11 border border-line px-4 text-sm font-semibold hover:border-red-600 hover:text-red-700"
                        >
                          Report issue
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmReturn(request.rental_id)}
                          className="h-11 bg-navy px-4 text-sm font-semibold text-white hover:bg-navy-soft"
                        >
                          Confirm return
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default BookingRequests;
