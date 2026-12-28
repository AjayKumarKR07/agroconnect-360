const ExportShipment = require("../models/ExportShipment");
const ExportRFQ = require("../models/ExportRFQ");
const Crop = require("../models/Crop");
const Notification = require("../models/Notification");
const User = require("../models/User");

// ==========================================
// GET EXPORTER DASHBOARD STATS
// GET /api/exporter/stats
// ==========================================
const getExporterStats = async (req, res) => {
  try {
    const shipments = await ExportShipment.find({ exporter: req.user._id });
    const rfqs = await ExportRFQ.find({ exporter: req.user._id });

    const activeContainers = shipments.filter(s => s.status !== "delivered" && s.status !== "cancelled").length;
    const customsCleared = shipments.filter(s => ["customs_cleared", "onboard_vessel", "delivered"].includes(s.status)).length;
    const totalVolumeTons = shipments.reduce((sum, s) => sum + (s.quantityTons || 0), 0);

    // totalValueUsd is not a stored field on ExportShipment.
    // Only count actual stored revenue; do not fabricate a price per ton.
    const totalRevenueUsd = shipments
      .filter(s => s.status === "delivered")
      .reduce((sum, s) => sum + (s.totalValueUsd || 0), 0);

    return res.status(200).json({
      success: true,
      stats: {
        totalShipments: shipments.length,
        activeContainers,
        customsCleared,
        totalVolumeTons,
        rfqCount: rfqs.length,
        totalRevenueUsd,
      },
    });
  } catch (error) {
    console.error("Exporter stats error:", error);
    return res.status(500).json({ success: false, message: "Unable to load exporter stats" });
  }
};

// ==========================================
// GET EXPORTER SHIPMENTS
// GET /api/exporter/shipments
// ==========================================
const getExporterShipments = async (req, res) => {
  try {
    const shipments = await ExportShipment.find({ exporter: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, shipments });
  } catch (error) {
    console.error("Exporter shipments error:", error);
    return res.status(500).json({ success: false, message: "Unable to load shipments" });
  }
};

// ==========================================
// CREATE EXPORT SHIPMENT
// POST /api/exporter/shipments
// ==========================================
const createExportShipment = async (req, res) => {
  try {
    const { containerNo, vessel, cargo, quantityTons, portOfOrigin, destPort, destinationCountry, etd, eta, pricePerTon } = req.body;

    const cNo   = typeof containerNo === "string" ? containerNo.trim() : "";
    const vsl   = typeof vessel === "string" ? vessel.trim() : "";
    const crg   = typeof cargo === "string" ? cargo.trim() : "";
    const pol   = typeof portOfOrigin === "string" ? portOfOrigin.trim() : "";
    const pod   = typeof destPort === "string" ? destPort.trim() : "";
    const ctry  = typeof destinationCountry === "string" ? destinationCountry.trim() : "";

    if (!cNo || !vsl || !crg || !pol || !pod || !ctry) {
      return res.status(400).json({ success: false, message: "All shipment details are required" });
    }

    const qty       = Number(quantityTons || 10);
    const ppt       = Number(pricePerTon  || 0);
    const totalVal  = ppt * qty;

    const shipment = await ExportShipment.create({
      exporter: req.user._id,
      containerNo: cNo,
      vessel: vsl,
      cargo: crg,
      quantityTons: qty,
      portOfOrigin: pol,
      destPort: pod,
      destinationCountry: ctry,
      status: "cfs_cold_storage",
      statusStep: 1,
      etd: etd ? new Date(etd) : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      eta: eta ? new Date(eta) : new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      pricePerTon:  ppt,
      totalValueUsd: totalVal,
    });

    return res.status(201).json({ success: true, message: "Container shipment created", shipment });
  } catch (error) {
    console.error("Create shipment error:", error);
    return res.status(500).json({ success: false, message: error.message || "Failed to create shipment" });
  }
};

// ==========================================
// GET EXPORTER RFQS
// GET /api/exporter/rfqs
// ==========================================
const getExporterRFQs = async (req, res) => {
  try {
    const rfqs = await ExportRFQ.find({ exporter: req.user._id }).populate("crop").sort({ createdAt: -1 });
    return res.status(200).json({ success: true, rfqs });
  } catch (error) {
    console.error("Exporter RFQs error:", error);
    return res.status(500).json({ success: false, message: "Unable to load RFQs" });
  }
};

// ==========================================
// CREATE EXPORT RFQ
// POST /api/exporter/rfqs
// ==========================================
const createExportRFQ = async (req, res) => {
  try {
    const { cropId, cropName, destinationCountry, containerSize, quantityTons, packagingNotes, targetPriceUsd } = req.body;

    if (!cropName || !destinationCountry || !quantityTons) {
      return res.status(400).json({ success: false, message: "Crop name, destination country and quantity are required" });
    }

    const rfq = await ExportRFQ.create({
      exporter: req.user._id,
      crop: cropId || null,
      cropName,
      destinationCountry,
      containerSize: containerSize || "20ft Reefer (Cold)",
      quantityTons: Number(quantityTons),
      packagingNotes: packagingNotes || "",
      targetPriceUsd: targetPriceUsd ? Number(targetPriceUsd) : undefined,
      status: "pending",
    });

    // Notify all active admins of new pending RFQ — silently, non-blocking
    try {
      const admins = await User.find({ role: "admin", isActive: true }).select("_id").lean();
      if (admins.length) {
        const adminNotifications = admins.map((a) => ({
          recipient: a._id,
          type: "export",
          title: "New Export RFQ Pending",
          message: `Exporter ${req.user.name || req.user.email} submitted an RFQ for "${cropName}" → ${destinationCountry} (${quantityTons} tons).`,
          isRead: false,
          link: "/admin/exports?tab=rfqs&status=pending",
          metadata: { rfqId: String(rfq._id), cropName, destinationCountry },
        }));
        await Notification.insertMany(adminNotifications, { ordered: false });
      }
    } catch (notifyErr) {
      console.error("Admin RFQ notification failed (non-critical):", notifyErr.message);
    }

    return res.status(201).json({ success: true, message: "Export RFQ submitted successfully", rfq });
  } catch (error) {
    console.error("Create RFQ error:", error);
    return res.status(500).json({ success: false, message: error.message || "Failed to submit RFQ" });
  }
};

// ==========================================
// UPDATE SHIPMENT STATUS
// PATCH /api/exporter/shipments/:id/status
// ==========================================
const STATUS_PROGRESSION = [
  "cfs_cold_storage",
  "port_gate_in",
  "customs_cleared",
  "onboard_vessel",
  "delivered",
];

const updateShipmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["cfs_cold_storage", "port_gate_in", "customs_cleared", "onboard_vessel", "delivered", "cancelled"];
    if (!allowed.includes(status))
      return res.status(400).json({ success: false, message: "Invalid status value" });

    const shipment = await ExportShipment.findOne({ _id: req.params.id, exporter: req.user._id });
    if (!shipment) return res.status(404).json({ success: false, message: "Shipment not found" });

    shipment.status    = status;
    shipment.statusStep = STATUS_PROGRESSION.indexOf(status) + 1;
    await shipment.save();

    return res.json({ success: true, message: "Shipment status updated", shipment });
  } catch (error) {
    console.error("updateShipmentStatus error:", error);
    return res.status(500).json({ success: false, message: "Failed to update status" });
  }
};

// ==========================================
// DELETE SHIPMENT
// DELETE /api/exporter/shipments/:id
// ==========================================
const deleteShipment = async (req, res) => {
  try {
    const shipment = await ExportShipment.findOneAndDelete({ _id: req.params.id, exporter: req.user._id });
    if (!shipment) return res.status(404).json({ success: false, message: "Shipment not found" });
    return res.json({ success: true, message: "Shipment deleted" });
  } catch (error) {
    console.error("deleteShipment error:", error);
    return res.status(500).json({ success: false, message: "Failed to delete shipment" });
  }
};

module.exports = {
  getExporterStats,
  getExporterShipments,
  createExportShipment,
  updateShipmentStatus,
  deleteShipment,
  getExporterRFQs,
  createExportRFQ,
};

