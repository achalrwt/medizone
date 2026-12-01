import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createClient } from '@supabase/supabase-js';
import axios from "axios";
import {
  FaBars, FaChartPie, FaBox, FaSignOutAlt, FaTruck,
  FaCogs, FaClipboardList, FaEdit, FaTrash, FaPlus,
  FaVideo, FaSearch, FaFilter, FaTimes, FaCheck, FaTimesCircle,
  FaInfoCircle, FaFilePdf, FaFileArchive, FaReply, FaStar, FaStarHalfAlt, FaRegStar
} from "react-icons/fa";
import { FaExchangeAlt } from 'react-icons/fa';

import logo from "../images/new_medizon.png";
import "../styles/ManufacturerDashboard.css";
import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';

const SUPABASE_URL = 'https://jxpcqexllpimzdadmnjc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4cGNxZXhsbHBpbXpkYWRtbmpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM1MTQwNTgsImV4cCI6MjA2OTA5MDA1OH0.bjC08-OrFZWN2vw1RAxIK8ba-XQmwqXNwQwPLxGG6fo';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const ManufacturerDashboard = () => {
//   const supabase = createClient(
//   "https://jxpcqexllpimzdadmnjc.supabase.co", // your Supabase URL
//   "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4cGNxZXhsbHBpbXpkYWRtbmpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM1MTQwNTgsImV4cCI6MjA2OTA5MDA1OH0.bjC08-OrFZWN2vw1RAxIK8ba-XQmwqXNwQwPLxGG6fo" // 🟡 Replace with your public anon key (not service key!)
// );

const [showImageModal, setShowImageModal] = useState(false);
const [currentImageUrl, setCurrentImageUrl] = useState('');

  
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [editProduct, setEditProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [currentVideoUrl, setCurrentVideoUrl] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [jsonData, setJsonData] = useState(null);
  const [updatingStocks] = useState({});
  const [returns, setReturns] = useState([]);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnAction, setReturnAction] = useState('');
  const [returnNotes, setReturnNotes] = useState('');
  const [deliveryFeedbacks, setDeliveryFeedbacks] = useState([]);
  const [feedbackSearchTerm, setFeedbackSearchTerm] = useState("");
  const [productFeedbacks, setProductFeedbacks] = useState([]);
  const [productFeedbackSearchTerm, setProductFeedbackSearchTerm] = useState("");
  const [manufacturerEmail, setManufacturerEmail] = useState("");
  const [manufacturerId, setManufacturerId] = useState("");
  const [formValues, setFormValues] = useState({
    name: "",
    description: "",
    mrp: "",
    price: "",
    category: "",
    stock: "",
    location: "",
    company: "",
    size: "",
    videoUrl: "",
    imageUrl: "",
    imageFiles: [],
    videoFile: null,
    returnPolicy: "no"
  });

  const [dashboardData, setDashboardData] = useState({
    totalProducts: 0,
    totalOrders: 0,
    recentOrders: [],
  });

 const orderStatuses = ['Order Placed', 'processing', 'out for delivery', 'delivered', 'completed','cancelled', 'return_requested'];

const orderStatusColors = {
  'Order Placed': 'orange',
  'processing': 'purple',
  'out for delivery': 'teal',
  'delivered': 'blue',
  'completed': 'green',
  'cancelled': 'red',
  'return_requested': 'orange'
};

  const categories = [
    
    "Pediatric",
    "Ortho",
    "Neuro",
    "Optho",
    "Physiotherapy",
    "Home Care",
    "ICU",
    "OT",
    "Respiratory",
    "Hospital Furniture",
    "Rent",
    "Cardiology",
    "Accessories",
    "General Surgery",
    "Radiology",
    "Urology",
    "Educational"
  ];

  const locations = [
    "Nagpur",
    "Amravati",
    "Mumbai",
    "Pune",
    "Aurangabad",
    "Nashik",
    "Thane",
    "Bhopal",
    "Indore",
    "Gwalior",
    "Jabalpur",
  ];

  const renderStarRating = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    return (
      <div className="star-rating">
        {[...Array(fullStars)].map((_, i) => (
          <FaStar key={`full-${i}`} className="star filled" />
        ))}
        {hasHalfStar && <FaStarHalfAlt key="half" className="star half" />}
        {[...Array(emptyStars)].map((_, i) => (
          <FaRegStar key={`empty-${i}`} className="star empty" />
        ))}
        <span className="rating-text">({rating.toFixed(1)})</span>
      </div>
    );
  };

  const renderReturnStatusBadge = (status) => {
    const statusColors = {
      requested: 'orange',
      processing: 'blue',
      approved: 'teal',
      rejected: 'red',
      refunded: 'green',
      completed: 'purple'
    };

    const color = statusColors[status] || 'gray';

    return (
      <span
        className="status-badge"
        style={{ backgroundColor: color }}
      >
        {status.toUpperCase()}
      </span>
    );
  };

  const renderStatusBadge = (status) => {
    const color = orderStatusColors[status] || 'gray';
    return (
      <span
        className="status-badge"
        style={{ backgroundColor: color }}
      >
        {status.toUpperCase()}
      </span>
    );
  };

  const navigate = useNavigate();

useEffect(() => {
  const getSession = async () => {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) {
      console.error("Error getting session:", error.message);
      return;
    }

    if (session?.user) {
      setManufacturerEmail(session.user.email);

      // ✅ fetch manufacturer from manufacturers table
      const { data: manufacturerData, error: manufError } = await supabase
        .from("manufacturers")  // <-- your table name
        .select("id")
        .eq("email", session.user.email)
        .single();

      if (manufError) {
        console.error("Error fetching manufacturer:", manufError.message);
      } else {
        setManufacturerId(manufacturerData.id);  // ✅ correct manufacturer_id
      }
    } else {
      console.warn("⚠ No session found — user not logged in");
    }
  };

  getSession();

  if (activePage === "products") {
    fetchProducts();
  } else if (activePage === "orders") {
    fetchOrders();
  } else if (activePage === "returns") {
    fetchReturns();
  }
}, [activePage]);

useEffect(() => {
  const getSessionAndFetch = async () => {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) {
      console.error("Error getting session:", error.message);
      return;
    }

    if (session?.user) {
      const email = session.user.email;
      setManufacturerEmail(email);

      if (activePage === "dashboard") {
        fetchDashboardData(email);

      }
    } else {
      console.warn("⚠️ No session found — user not logged in");
    }
  };

  getSessionAndFetch();
}, [activePage]);





  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, filterCategory, filterLocation]);

  const getToken = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      throw new Error("No authentication token found");
    }
    return token;
  };


  const fetchReturns = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('order_returns')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setReturns(data || []);
    } catch (error) {
      console.error("Error fetching returns:", error);
      setReturns([]);
    } finally {
      setIsLoading(false);
    }
  };

 const fetchProducts = async () => {
  setIsLoading(true);
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('manufacturer_email', manufacturerEmail);

    if (error) {
      console.error("Supabase fetch error:", error.message);
      setProducts([]);
    } else {
      setProducts(data || []);
    }
  } catch (err) {
    console.error("Error fetching products:", err.message);
    setProducts([]);
  } finally {
    setIsLoading(false);
  }
};


  const fetchDashboardData = async () => {
  setIsLoading(true);
  try {
    const [productData, { data: allOrders }] = await Promise.all([
      supabase
        .from("products")
        .select("id, name") // 👈 only need id + name
        .eq("manufacturer_email", manufacturerEmail),
      supabase
        .from("product_order")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    const manufacturerProducts = productData.data || [];  // ✅ now defined
    const manufacturerProductIds = manufacturerProducts.map((p) => p.id);

    const relevantOrders = allOrders
      .map((order) => {
        let items = order.items;

        if (typeof items === "string") {
          try {
            items = JSON.parse(items);
          } catch (e) {
            console.warn("⚠️ Invalid JSON in order.items for order ID:", order.id);
            return null;
          }
        }

        if (!Array.isArray(items)) return null;

        // ✅ filter & attach product name
        const relevantItems = items
          .filter((item) =>
            manufacturerProductIds.includes(
              item.product_id || item.product || item.id
            )
          )
          .map((item) => {
            const product = manufacturerProducts.find(
              (p) => p.id === item.product_id
            );
            return {
              ...item,
              name: product ? product.name : "Unknown Product",
            };
          });

        if (relevantItems.length === 0) return null;

        return { ...order, items: relevantItems };
      })
      .filter(Boolean);

    setDashboardData({
      totalProducts: manufacturerProductIds.length,
      totalOrders: relevantOrders.length,
      recentOrders: relevantOrders,
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
  } finally {
    setIsLoading(false);
  }
};

const fetchOrders = async () => {
  setIsLoading(true);
  try {
    // ✅ Get all product IDs for this manufacturer
    const { data: products, error: productError } = await supabase
      .from("products")
      .select("id, name")   // 👈 fetch name too
      .eq("manufacturer_email", manufacturerEmail);

    if (productError) throw productError;

    const manufacturerProducts = products || [];
    const manufacturerProductIds = manufacturerProducts.map((p) => p.id);

    // ✅ Fetch all orders
    const { data: rawOrders, error } = await supabase
      .from("product_order")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    // ✅ Filter + enrich orders with product names
    const enrichedOrders = rawOrders.map((order) => {
      let items = order.items;

      if (typeof items === "string") {
        try {
          items = JSON.parse(items);
        } catch (e) {
          console.warn("Invalid JSON in order.items:", order.id);
          items = [];
        }
      }

      if (!Array.isArray(items)) return null;

      // Only keep items from this manufacturer and attach product name
      const relevantItems = items
        .filter((item) =>
          manufacturerProductIds.includes(item.product_id || item.product || item.id)
        )
        .map((item) => {
          const product = manufacturerProducts.find((p) => p.id === item.product_id);
          return {
            ...item,
            name: product ? product.name : "Unknown Product", // ✅ attach name
          };
        });

      if (relevantItems.length === 0) return null;

      return { ...order, items: relevantItems };
    }).filter(Boolean);

    setOrders(enrichedOrders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    setOrders([]);
  } finally {
    setIsLoading(false);
  }
};




  const handleReturnStatusUpdate = async (returnId, newStatus) => {
  try {
    setIsLoading(true);

    const updates = {
      status: newStatus,
      processed_at: new Date().toISOString(),
      notes: returnNotes,
    };

    if (newStatus === "refunded") {
      updates.refund_amount = selectedReturn?.refund_amount || 0;
      updates.refund_date = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("order_returns")
      .update(updates)
      .eq("id", returnId)
      .select();

    if (error) throw error;

    if (newStatus === "approved") {
      const { data: orderData, error: orderError } = await supabase
        .from("product_order")
        .select("items")
        .eq("id", selectedReturn.order_id)
        .single();

      if (!orderError && orderData.items) {
        // ✅ get Supabase token once
        const {
          data: { session },
        } = await supabase.auth.getSession();
        const token = session?.access_token;

        if (!token) {
          throw new Error("No authentication token found");
        }

        for (const item of orderData.items) {
          await axios.put(
            `https://medizonerepo-backend-3yro.onrender.com/api/products/update-stock/${item.product_id}`,
            { quantity: item.quantity },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
        }
      }
    }

    alert(`Return status updated to ${newStatus}`);
    setShowReturnModal(false);
    await fetchReturns();
  } catch (error) {
    console.error("Error updating return status:", error);
    alert(`Error: ${error.message}`);
  } finally {
    setIsLoading(false);
  }
};


  const generateReturnPDF = (returnItem) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(40, 53, 147);
    doc.text('NewMedizon - Return Invoice', 105, 20, { align: 'center' });

    doc.setFontSize(12);
    doc.text(`Return ID: ${returnItem.id}`, 14, 30);
    doc.text(`Order ID: ${returnItem.order_id}`, 14, 40);
    doc.text(`Customer Email: ${returnItem.user_email}`, 14, 50);
    doc.text(`Status: ${returnItem.status.toUpperCase()}`, 14, 60);
    doc.text(`Request Date: ${new Date(returnItem.created_at).toLocaleDateString()}`, 14, 70);

    if (returnItem.processed_at) {
      doc.text(`Processed Date: ${new Date(returnItem.processed_at).toLocaleDateString()}`, 14, 80);
    }

    if (returnItem.refund_amount) {
      doc.text(`Refund Amount: ₹${returnItem.refund_amount}`, 14, 90);
    }

    doc.setFontSize(14);
    doc.text('Return Reason:', 14, 100);
    doc.setFontSize(12);
    doc.text(returnItem.return_reason, 20, 110);

    if (returnItem.detailed_reason) {
      doc.text('Detailed Reason:', 14, 120);
      const splitText = doc.splitTextToSize(returnItem.detailed_reason, 180);
      doc.text(splitText, 20, 130);
    }

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(
      'Thank you for your business!',
      14,
      doc.internal.pageSize.height - 20
    );

    doc.save(`NewMedizon_Return_${returnItem.id}.pdf`);
  };

  const filterProducts = () => {
    let result = [...products];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(product => {
        const name = product.name ? product.name.toLowerCase() : '';
        const company = product.company ? product.company.toLowerCase() : '';
        const description = typeof product.description === 'string'
          ? product.description.toLowerCase()
          : '';

        return (
          name.includes(term) ||
          company.includes(term) ||
          description.includes(term)
        );
      });
    }

    if (filterCategory) {
      result = result.filter(product => product.category === filterCategory);
    }

    if (filterLocation) {
      result = result.filter(product => product.location === filterLocation);
    }

    setFilteredProducts(result);
  };

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });

    const sortedProducts = [...filteredProducts].sort((a, b) => {
      if (a[key] < b[key]) {
        return direction === 'asc' ? -1 : 1;
      }
      if (a[key] > b[key]) {
        return direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    setFilteredProducts(sortedProducts);
  };

const saveProduct = async (e) => {
  e.preventDefault();

  if (
    !formValues.name ||
    !formValues.stock ||
    !formValues.category ||
    !formValues.location ||
    !formValues.company
  ) {
    alert("Please fill all required fields");
    return;
  }

  setIsLoading(true);

  try {
    // helper for image upload
    const uploadImagesToSupabase = async (files) => {
      const uploaded = [];
      for (const file of files.slice(0, 4)) { // limit 4
        const ext = file.name.split(".").pop();
        const fileName = `${Date.now()}_${Math.random()
          .toString(36)
          .substring(2, 8)}.${ext}`;

        const { error } = await supabase.storage
          .from("product-images")
          .upload(fileName, file);

        if (error) throw new Error("Image upload failed: " + error.message);

        const { data: publicData } = supabase.storage
          .from("product-images")
          .getPublicUrl(fileName);

        uploaded.push(publicData.publicUrl);
      }
      return uploaded;
    };

    // helper for video upload
    const uploadVideoToSupabase = async (file) => {
      const ext = file.name.split(".").pop();
      const fileName = `${Date.now()}_video.${ext}`;
      const { error } = await supabase.storage
        .from("product-videos")
        .upload(fileName, file);
      if (error) throw new Error("Video upload failed: " + error.message);
      const { data: publicData } = supabase.storage
        .from("product-videos")
        .getPublicUrl(fileName);
      return publicData.publicUrl;
    };

    // shared upload logic
    let uploadedImages = [];
    let imageUrl = "";
    let videoUrl = "";

    // upload new image files if selected
    if (Array.isArray(formValues.imageFiles) && formValues.imageFiles.length > 0) {
      uploadedImages = await uploadImagesToSupabase(formValues.imageFiles);
    } else if (formValues.imageUrl) {
      // reuse existing images if no new upload
      try {
        uploadedImages =
          typeof formValues.imageUrl === "string"
            ? JSON.parse(formValues.imageUrl)
            : formValues.imageUrl;
      } catch {
        uploadedImages = [formValues.imageUrl];
      }
    }

    imageUrl = JSON.stringify(uploadedImages);

    // upload video if selected
    if (formValues.videoFile instanceof File) {
      videoUrl = await uploadVideoToSupabase(formValues.videoFile);
    } else {
      videoUrl = formValues.videoUrl || "";
    }
// 🧠 Normalize size before sending
let sizeValue = formValues.size;
let finalSize = [];

if (typeof sizeValue === "string") {
  finalSize = sizeValue
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
} else if (Array.isArray(sizeValue)) {
  finalSize = sizeValue.filter(Boolean);
}

// if nothing entered, keep it as empty array
if (!Array.isArray(finalSize) || finalSize.length === 0) {
  finalSize = [];
}

    // 🧩 Prepare data payload
const productPayload = {
  name: formValues.name,
  description: formValues.description || "",
  mrp: parseFloat(formValues.mrp || 0),
  price: parseFloat(formValues.price || 0),
  category: formValues.category,
  stock: parseInt(formValues.stock),
  location: formValues.location,
  company: formValues.company,
  size: finalSize, // ✅ always array (fixes malformed array literal)
  returnPolicy: formValues.returnPolicy || "no",
  imageUrl,
  videoUrl,
  manufacturer_email: manufacturerEmail || "",
  manufacturer_id: manufacturerId || "",
};

    if (editProduct) {
      // 🟡 UPDATE PRODUCT
      const { error: updateError } = await supabase
        .from("products")
        .update(productPayload)
        .eq("id", editProduct.id);

      if (updateError) throw new Error(updateError.message);

      alert("✅ Product updated successfully!");
    } else {
      // 🟢 ADD NEW PRODUCT
      const { error: insertError } = await supabase
        .from("products")
        .insert([productPayload]);

      if (insertError) throw new Error(insertError.message);

      alert("✅ Product added successfully!");
    }

    closeModal();
    fetchProducts();
  } catch (error) {
    console.error("❌ Error saving product:", error);
    alert(error.message || "Failed to save product");
  } finally {
    setIsLoading(false);
  }
};





const deleteProduct = async (id) => {
  if (!id) {
    alert("Invalid product ID!");
    return;
  }

  if (!window.confirm("Are you sure you want to delete this product?")) return;

  try {
    setIsLoading(true);

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) throw error;

    alert("✅ Product deleted successfully!");
    fetchProducts();
  } catch (error) {
    console.error("Error deleting product:", error.message);
    alert("❌ Failed to delete product. Please try again.");
  } finally {
    setIsLoading(false);
  }
};


const handleOrderStatusChange = async (orderId, newStatus) => {
  try {
    setIsLoading(true);

    // 1. Get current order details from Supabase
    const { data: currentOrder, error: fetchError } = await supabase
      .from('product_order')
      .select('*')
      .eq('id', orderId)
      .single();

    if (fetchError) throw fetchError;

    // 2. Check if we need to update stock in MongoDB
    const currentStatus = currentOrder.status;
    const shouldUpdateStock =
      (currentStatus !== 'completed' && newStatus === 'completed') || // Order completed
      (currentStatus !== 'cancelled' && newStatus === 'cancelled');   // Order cancelled

    if (shouldUpdateStock) {
      try {
        // Verify stock if completing order
        if (newStatus === 'completed') {
          for (const item of currentOrder.items) {
            const productResponse = await axios.get(
              `https://medizonerepo-backend-3yro.onrender.com/api/products/${item.product_id}`,
              { headers: { Authorization: `Bearer ${getToken()}` } }
            );

            if (productResponse.data.stock < item.quantity) {
              throw new Error(`Insufficient stock for ${productResponse.data.name}`);
            }
          }
        }

        // Update stock
        for (const item of currentOrder.items) {
          const quantityChange = newStatus === 'completed' ? -item.quantity : +item.quantity;

          console.log("🔍 product_id:", item.product_id);
console.log("📦 order quantity:", item.quantity);
console.log("📥 quantityChange:", quantityChange);


          await axios.put(
            `https://medizonerepo-backend-3yro.onrender.com/api/products/update-stock/${item.product_id}`,
            { quantity: quantityChange },
            { headers: { Authorization: `Bearer ${getToken()}` } }
          );
        }
      } catch (stockError) {
        console.error('Stock update failed:', stockError);
        alert('Order status could not be updated due to stock issues: ' + stockError.message);
        return;
      }
    }

    // 3. Update order status in Supabase
    const { data, error } = await supabase
      .from('product_order')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (error) throw error;

    // 4. Update local state
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    setOrders(updatedOrders);

    // 5. Refresh dashboard if active
    if (activePage === 'dashboard') {
      fetchDashboardData();
  
    }

    alert(`Order status updated to ${newStatus}`);
  } catch (error) {
    console.error('Error updating order status:', error);
    alert('Error updating order status: ' + (error.message || 'Unknown error'));
  } finally {
    setIsLoading(false);
  }
};

  const generateOrderPDF = (order) => {
    const doc = new jsPDF();

    const primaryColor = [40, 53, 147];
    const secondaryColor = [100, 100, 100];

    doc.setFontSize(16);
    doc.setTextColor(...primaryColor);
    doc.text('ORDER INVOICE', 105, 40, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(...secondaryColor);
    doc.text('Invoice Number:', 20, 50);
    doc.text('Order Date:', 20, 55);
    doc.text('Order Status:', 20, 60);

    doc.setTextColor(0, 0, 0);
    doc.text(order.id.toString(), 50, 50);
    doc.text(new Date(order.created_at).toLocaleDateString(), 50, 55);
    doc.text(order.status.toUpperCase(), 50, 60);

    doc.setTextColor(...secondaryColor);
    doc.text('Customer Details:', 120, 50);
    doc.text('Name:', 120, 55);
    doc.text('Email:', 120, 60);
    doc.text('Contact:', 120, 65);

    doc.setTextColor(0, 0, 0);
    doc.text(order.full_name || 'N/A', 150, 55);
    doc.text(order.email || 'N/A', 150, 60);
    doc.text(order.contact_number || 'N/A', 150, 65);

    if (order.address) {
      doc.setTextColor(...secondaryColor);
      doc.text('Shipping Address:', 20, 75);

      doc.setTextColor(0, 0, 0);
      const addressLines = [
        order.address.street,
        `${order.address.city}, 
        ${order.address.state}`,
        `Postal Code: ${order.address.postal_code}`,
        order.address.country
      ].filter(Boolean);

      addressLines.forEach((line, index) => {
        doc.text(line, 20, 80 + (index * 5));
      });
    }

    if (order.items && order.items.length > 0) {
      const headers = [
        { header: 'No.', dataKey: 'index', width: 10 },
        { header: 'Product', dataKey: 'name', width: 70 },
        { header: 'Unit Price (₹)', dataKey: 'price', width: 30 },
        { header: 'Qty', dataKey: 'quantity', width: 20 },
        { header: 'Total (₹)', dataKey: 'total', width: 30 }
      ];

      const tableData = order.items.map((item, index) => ({
        index: index + 1,
        name: item.name || 'N/A',
        price: item.price ? item.price.toFixed(2) : '0.00',
        quantity: item.quantity || 0,
        total: (item.price * item.quantity).toFixed(2)
      }));

      const subtotal = order.total_amount;
      const tax = 0;
      const grandTotal = subtotal + tax;

      tableData.push({
        index: '',
        name: '',
        price: 'SUBTOTAL',
        quantity: '',
        total: subtotal.toFixed(2)
      });

      if (tax > 0) {
        tableData.push({
          index: '',
          name: '',
          price: 'TAX',
          quantity: '',
          total: tax.toFixed(2)
        });
      }

      tableData.push({
        index: '',
        name: '',
        price: 'GRAND TOTAL',
        quantity: '',
        total: grandTotal.toFixed(2)
      });

      autoTable(doc, {
        startY: 100,
        head: [headers.map(h => h.header)],
        body: tableData.map(row => headers.map(h => row[h.dataKey])),
        theme: 'grid',
        headStyles: {
          fillColor: primaryColor,
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 10
        },
        bodyStyles: {
          fontSize: 10,
          cellPadding: 3,
          textColor: [0, 0, 0]
        },
        columnStyles: {
          0: { halign: 'center' },
          1: { halign: 'left' },
          2: { halign: 'right' },
          3: { halign: 'center' },
          4: { halign: 'right' }
        },
        styles: {
          overflow: 'linebreak',
          cellPadding: 2
        },
        didDrawPage: function (data) {
          if (data.pageNumber === data.pageCount) {
            const totalRows = tableData.slice(-3);
            totalRows.forEach((_, i) => {
              const rowIndex = data.table.body.length - 3 + i;
              if (rowIndex >= 0) {
                const row = data.table.body[rowIndex];
                doc.setFontStyle('bold');
                row.cells.forEach(cell => {
                  cell.styles.fontStyle = 'bold';
                  if (i === totalRows.length - 1) {
                    cell.styles.textColor = primaryColor;
                  }
                });
              }
            });
          }
        }
      });
    }

    doc.setFontSize(10);
    doc.setTextColor(...secondaryColor);
    doc.text('Payment Method:', 20, doc.lastAutoTable.finalY + 10);
    doc.setTextColor(0, 0, 0);
    doc.text(order.payment_method.toUpperCase() || 'N/A', 50, doc.lastAutoTable.finalY + 10);

    doc.setFontSize(12);
    doc.setTextColor(...primaryColor);
    doc.text('Thank you for your business!', 105, doc.lastAutoTable.finalY + 20, { align: 'center' });

    doc.setFontSize(8);
    doc.setTextColor(...secondaryColor);
    doc.text('For any queries, please contact support@newmedizon.com', 105, doc.internal.pageSize.height - 10, { align: 'center' });

    doc.save(`Invoice_${order.id}.pdf`);
  };

  const generateAllOrdersPDF = () => {
    if (orders.length === 0) {
      alert("No orders available to download");
      return;
    }

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm'
    });

    const primaryColor = [40, 53, 147];
    const secondaryColor = [100, 100, 100];
    const margin = 15;

    doc.setFontSize(18);
    doc.setTextColor(...primaryColor);
    doc.setFont('helvetica', 'bold');
    doc.text(' ORDERS REPORT', doc.internal.pageSize.width / 2, margin, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(...secondaryColor);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated on: ${new Date().toLocaleString()}`, margin, margin + 10);
    doc.text(`Total Orders: ${orders.length}`, doc.internal.pageSize.width - margin, margin + 10, { align: 'right' });

    const columns = [
      { header: 'ORDER ID', dataKey: 'id', width: 20 },
      { header: 'DATE', dataKey: 'date', width: 20 },
      { header: 'CUSTOMER', dataKey: 'customer', width: 30 },
      { header: 'EMAIL', dataKey: 'email', width: 40 },
      { header: 'STATUS', dataKey: 'status', width: 25 },
      { header: 'AMOUNT (₹)', dataKey: 'amount', width: 25 },
      { header: 'PAYMENT', dataKey: 'payment', width: 25 },
      { header: 'ITEMS', dataKey: 'items', width: 15 }
    ];

    const tableData = orders.map(order => ({
      id: order.id.toString(),
      date: new Date(order.created_at).toLocaleDateString(),
      customer: order.full_name || 'N/A',
      email: order.email || 'N/A',
      status: order.status.toUpperCase(),
      amount: order.total_amount.toFixed(2),
      payment: order.payment_method || 'N/A',
      items: order.items ? order.items.length.toString() : '0'
    }));

    autoTable(doc, {
      startY: margin + 20,
      head: [columns.map(col => col.header)],
      body: tableData.map(row => columns.map(col => row[col.dataKey])),
      theme: 'grid',
      headStyles: {
        fillColor: primaryColor,
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9,
        cellPadding: 4,
        halign: 'center'
      },
      bodyStyles: {
        fontSize: 8,
        cellPadding: 3,
        textColor: [0, 0, 0],
        lineColor: [200, 200, 200],
        lineWidth: 0.2
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      columnStyles: columns.reduce((styles, col) => {
        styles[col.header] = {
          cellWidth: col.width,
          halign: col.dataKey === 'amount' ? 'right' : 'left'
        };
        return styles;
      }, {}),
      margin: { horizontal: margin },
      pageBreak: 'auto',
      styles: {
        overflow: 'linebreak',
        minCellHeight: 8
      },
      didDrawPage: function (data) {
        doc.setFontSize(8);
        doc.setTextColor(...secondaryColor);
        doc.text(
          `Page ${data.pageCount} of ${data.pageNumber}`,
          doc.internal.pageSize.width / 2,
          doc.internal.pageSize.height - 10,
          { align: 'center' }
        );
      }
    });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    doc.save(`Payment Recieved_${timestamp}.pdf`);
  };

 

  const openModal = (product = null) => {
  if (product) {
    // 🧠 Parse imageUrl safely (it might be JSON string or array)
    let parsedImages = [];

    try {
      if (typeof product.imageUrl === "string") {
        parsedImages = JSON.parse(product.imageUrl);
      } else if (Array.isArray(product.imageUrl)) {
        parsedImages = product.imageUrl;
      } else if (product.imageUrl) {
        parsedImages = [product.imageUrl];
      }
    } catch (e) {
      console.warn("Failed to parse imageUrl:", product.imageUrl);
      parsedImages = [];
    }

    setEditProduct(product);
    setFormValues({
      name: product.name || "",
      description: product.description || "",
      mrp: product.mrp || "",
      price: product.price || "",
      category: product.category || "",
      stock: product.stock || "",
      location: product.location || "",
      company: product.company || "",
     size: Array.isArray(product.size)
  ? product.size.join(", ")
  : product.size || "",

      videoUrl: product.videoUrl || "",
      imageUrl: parsedImages, // ✅ fixed: now an array, not a string
      imageFiles: [],
      videoFile: null,
      returnPolicy: product.returnPolicy || "no",
    });
  } else {
    resetForm();
  }

  setIsModalOpen(true);
};


  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormValues({
      name: "",
      description: "",
      mrp: "",
      price: "",
      category: "",
      stock: "",
      location: "",
      company: "",
      size: "",
      videoUrl: "",
      imageUrl: "",
      imageFiles: [],
      videoFile: null,
      returnPolicy: "no"
    });
    setEditProduct(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleFileChange = (e) => {
  const { name, files } = e.target;

  if (name === "imageFiles") {
    // ✅ Allow up to 4 images
    const selectedFiles = Array.from(files).slice(0, 4);

    // ✅ Save actual file objects for upload
    setFormValues(prev => ({
      ...prev,
      imageFiles: selectedFiles,
    }));

    // (Optional) show local previews
    const previews = selectedFiles.map(file => URL.createObjectURL(file));
    setFormValues(prev => ({
      ...prev,
      imageUrl: previews, // for preview only — not uploaded
    }));

  } else if (name === "videoFile") {
    const file = files[0];
    if (file) {
      // ✅ Save actual file object
      setFormValues(prev => ({
        ...prev,
        videoFile: file,
      }));

      // Optional: preview video
      const previewUrl = URL.createObjectURL(file);
      setFormValues(prev => ({
        ...prev,
        videoUrl: previewUrl,
      }));
    }
  }
};


  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("manufacturerId");
    navigate("/login");
  };

  const handlePasswordUpdate = async () => {
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    try {
      setIsLoading(true);
      const token = getToken();
      const response = await axios.put(
        "https://medizonerepo-backend-3yro.onrender.com/api/auth/update-password",
        { email, oldPassword, newPassword },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMessage(response.data.message);
      setTimeout(() => {
        localStorage.removeItem("token");
        navigate("/login");
      }, 2000);
    } catch (error) {
      setMessage("");
      setError(error.response?.data?.message || "Error updating password.");
    } finally {
      setIsLoading(false);
    }
  };

  const openVideoModal = (videoUrl) => {
    setCurrentVideoUrl(videoUrl);
    setShowVideoModal(true);
  };

  const closeVideoModal = () => {
    setShowVideoModal(false)
    setCurrentVideoUrl("");
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterCategory("");
    setFilterLocation("");
  };
  const openImageModal = (url) => {
  setCurrentImageUrl(url);
  setShowImageModal(true);
};

const closeImageModal = () => {
  setShowImageModal(false);
  setCurrentImageUrl('');
};


  const showProductDetails = (product) => {
    const descriptionData = {
      description: product.description
    };
    setJsonData(descriptionData);
    setShowJsonModal(true);
  };

  const showOrderItemDetails = (item) => {
    setJsonData(item);
    setShowJsonModal(true);
  };

  return (
    <div className="dashboard-container">
      <div className={`sidebar ${isCollapsed ? "collapsed" : ""}`}>
        <div className="sidebar-logo">
          <img src={logo} alt="Company Logo" />
        </div>
        <button className="toggle-btn" onClick={() => setIsCollapsed(!isCollapsed)}>
          <FaBars />
        </button>
        <ul>
          <li className={activePage === "dashboard" ? "active" : ""} onClick={() => setActivePage("dashboard")}>
            <FaChartPie />
            {!isCollapsed && <span>Dashboard</span>}
          </li>
          <li className={activePage === "products" ? "active" : ""} onClick={() => setActivePage("products")}>
            <FaBox />
            {!isCollapsed && <span>Products</span>}
          </li>
          <li className={activePage === "orders" ? "active" : ""} onClick={() => setActivePage("orders")}>
            <FaClipboardList />
            {!isCollapsed && <span>Orders</span>}
          </li>
          <li className={activePage === "returns" ? "active" : ""} onClick={() => setActivePage("returns")}>
            <FaReply />
            {!isCollapsed && <span>Returns</span>}
          </li>
          
          <li className={activePage === "settings" ? "active" : ""} onClick={() => setActivePage("settings")}>
            <FaCogs />
            {!isCollapsed && <span>Settings</span>}
          </li>
        </ul>
        <button className="logout-btn-manuf" onClick={handleLogout}>
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>

      <div className={`content ${isCollapsed ? "collapsed" : ""}`}>
        <div className="header">
          <h1>Manufacturer Dashboard</h1>
          {isLoading && <div className="loading-overlay">Loading...</div>}
        </div>

        {activePage === "dashboard" && (
          <div className="dashboard-page">
            <h2 className="page-header">Dashboard Overview</h2>
            <div className="dashboard-cards">
              <div className="card">
                <h3>Total Orders</h3>
                <p>{dashboardData.totalOrders}</p>
                <div
                  className="view-all-btn"
                  onClick={() => setActivePage("orders")}
                >
                  View All
                </div>
              </div>
              <div className="card">
                <h3>Total Products</h3>
                <p>{dashboardData.totalProducts}</p>
                <div
                  className="view-all-btn"
                  onClick={() => setActivePage("products")}
                >
                  View All
                </div>
              </div>
            </div>

            <div className="recent-orders-section">
              <h3>Recent Orders</h3>
              {dashboardData.recentOrders?.length > 0 ? (
                <table className="recent-orders-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData.recentOrders.map(order => (
                      <tr key={order.id}>
                        <td>{order.id}</td>
                        <td>{order.full_name}</td>
                        <td>₹{order.total_amount}</td>
                        <td>{renderStatusBadge(order.status || 'Order Placed')}</td>
                        <td>{new Date(order.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No recent orders</p>
              )}
            </div>
          </div>
        )}

        {activePage === "products" && (
          <div className="products-container">
            <div className="products-header">
              <h2>Products</h2>
              <div>
                <button className="add-product-btn" onClick={() => openModal()}>
                  <FaPlus /> Add Product
                </button>
              </div>
            </div>

            <div className="products-controls">
              <div className="search-box">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <FaTimes
                    className="clear-search"
                    onClick={() => setSearchTerm("")}
                  />
                )}
              </div>

              <div className="filter-controls">
                <div className="filter-group">
                  <FaFilter className="filter-icon" />
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {categories.map((category, index) => (
                      <option key={index} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <FaFilter className="filter-icon" />
                  <select
                    value={filterLocation}
                    onChange={(e) => setFilterLocation(e.target.value)}
                  >
                    <option value="">All Locations</option>
                    {locations.map((location, index) => (
                      <option key={index} value={location}>{location}</option>
                    ))}
                  </select>
                </div>

                {(filterCategory || filterLocation) && (
                  <button
                    className="clear-filters-btn"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            <div className="table-responsive">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Video</th>
                    <th onClick={() => requestSort('name')}>
                      Name {sortConfig.key === 'name' && (
                        sortConfig.direction === 'asc' ? '↑' : '↓'
                      )}
                    </th>
                    <th onClick={() => requestSort('company')}>
                      Company {sortConfig.key === 'company' && (
                        sortConfig.direction === 'asc' ? '↑' : '↓'
                      )}
                    </th>
                    <th>Description</th>
                    <th onClick={() => requestSort('mrp')}>
                      MRP {sortConfig.key === 'mrp' && (
                        sortConfig.direction === 'asc' ? '↑' : '↓'
                      )}
                    </th>
                    <th onClick={() => requestSort('price')}>
                      Price {sortConfig.key === 'price' && (
                        sortConfig.direction === 'asc' ? '↑' : '↓'
                      )}
                    </th>
                    <th>Category</th>
                    <th onClick={() => requestSort('stock')}>
                      Stock {sortConfig.key === 'stock' && (
                        sortConfig.direction === 'asc' ? '↑' : '↓'
                      )}
                    </th>
                    <th>Location</th>
                    <th>Size</th>
                    <th>Return Policy</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                      <tr key={product.id}>
   <td>
  {product.imageUrl && (() => {
    let images = [];

    try {
      // Parse JSON safely
      if (typeof product.imageUrl === "string") {
        images = JSON.parse(product.imageUrl);
      } else if (Array.isArray(product.imageUrl)) {
        images = product.imageUrl;
      }
    } catch (e) {
      images = [product.imageUrl]; // fallback for single string
    }

    if (images.length === 0) return null;

    // Show only first image, but clicking opens all in modal
    const firstImage = images[0];

    return (
      <div
        className="image-thumbnail"
        style={{ display: "flex", justifyContent: "center" }}
      >
        <img
          src={firstImage}
          alt={product.name}
          style={{
            width: "60px",
            height: "60px",
            objectFit: "cover",
            cursor: "pointer",
            borderRadius: "4px",
          }}
          onClick={() => openImageModal(images)} // open all images
        />
        {images.length > 1 && (
          <div
            style={{
              marginLeft: "4px",
              fontSize: "12px",
              color: "#555",
              alignSelf: "center",
            }}
          >
            +{images.length - 1} more
          </div>
        )}
      </div>
    );
  })()}
</td>



                        <td>
                          {product.videoUrl ? (
                            <button
                              className="video-preview-button"
                              onClick={() => openVideoModal(product.videoUrl)}
                            >
                              <FaVideo /> View Video
                            </button>
                          ) : (
                            <span>No Video</span>
                          )}
                        </td>
                        <td>{product.name}</td>
                        <td>{product.company}</td>
                        <td
                          className="description-cell clickable"
                          onClick={() => showProductDetails(product)}
                        >
                          {product.description || "No description"}
                          <FaInfoCircle className="info-icon" />
                        </td>
                        <td>₹ {product.mrp}</td>
                        <td>₹ {product.price}</td>
                        <td>{product.category}</td>
                        <td>
                          {updatingStocks[product._id] !== undefined ?
                            updatingStocks[product._id] :
                            product.stock}
                        </td>
                        <td>{product.location}</td>
                        <td>
  {Array.isArray(product.size)
    ? product.size.join(", ")
    : product.size || "-"}
</td>

                        <td>{product.returnPolicy === 'yes' ? 'Yes' : 'No'}</td>
                        <td>
                          <button
                            className="action-btn edit-btn"
                            onClick={() => openModal(product)}
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="action-btn delete-btn"
                            onClick={() => deleteProduct(product.id)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="11" className="no-data">
                        {products.length === 0
                          ? "No products available. Click 'Add Product' to create one."
                          : "No products match your filters."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {isModalOpen && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3>{editProduct ? "Edit Product" : "Add Product"}</h3>
                <button className="close-modal" onClick={closeModal}>
                  &times;
                </button>
              </div>
              <form onSubmit={saveProduct}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Name*</label>
                    <input
                      type="text"
                      name="name"
                      value={formValues.name}
                      onChange={handleInputChange}
                      placeholder="Product Name"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Company*</label>
                    <input
                      type="text"
                      name="company"
                      value={formValues.company}
                      onChange={handleInputChange}
                      placeholder="Manufacturer Company"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formValues.description}
                    onChange={handleInputChange}
                    placeholder="Product Description"
                    rows="3"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>MRP</label>
                    <input
                      type="number"
                      name="mrp"
                      value={formValues.mrp}
                      onChange={handleInputChange}
                      placeholder="Product MRP"
                    />
                  </div>
                  <div className="form-group">
                    <label>Price</label>
                    <input
                      type="number"
                      name="price"
                      value={formValues.price}
                      onChange={handleInputChange}
                      placeholder="Product Price"
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock*</label>
                    <input
                      type="number"
                      name="stock"
                      value={formValues.stock}
                      onChange={handleInputChange}
                      placeholder="Product Stock"
                      required
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="size" style={{ fontWeight: "bold" }}> Size</label>
<input
  type="text"
  id="size"
  name="size"
  placeholder="e.g. S, M, L or 250ml, 500ml or Universal"
  value={
    Array.isArray(formValues.size)
      ? formValues.size.join(", ")
      : formValues.size || ""
  }
  onChange={(e) => {
    const inputValue = e.target.value;

    // Split only when submitting or saving, not while typing
    setFormValues((prev) => ({
      ...prev,
      size: inputValue, // temporarily keep it as text
    }));
  }}
  onKeyDown={(e) => {
    // Stop parent handlers from blocking the comma
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation?.();
  }}
  className="form-control"
/>
<small style={{ color: "#666" }}>
  Separate multiple sizes with commas. Leave blank for universal or no size.
</small>

                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category*</label>
                    <select
                      name="category"
                      value={formValues.category}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select a category</option>
                      {categories.map((category, index) => (
                        <option key={index} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Location*</label>
                    <select
                      name="location"
                      value={formValues.location}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select a location</option>
                      {locations.map((location, index) => (
                        <option key={index} value={location}>
                          {location}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Return Policy*</label>
                  <select
                    name="returnPolicy"
                    value={formValues.returnPolicy}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="no">No Return Policy</option>
                    <option value="yes">Has Return Policy</option>
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Product Image*</label>
                    <input
  type="file"
  name="imageFiles"
  onChange={handleFileChange}
  accept="image/*"
  multiple
/>
                    {Array.isArray(formValues.imageUrl) && formValues.imageUrl.length > 0 && (
  <div className="file-preview-grid">
    {formValues.imageUrl.map((url, index) => (
      <div key={index} className="file-preview">
        <img
          src={url}
          alt={`Preview ${index + 1}`}
          className="image-preview"
        />
        <button
          type="button"
          className="remove-file-btn"
          onClick={() =>
            setFormValues((prev) => ({
              ...prev,
              imageUrl: prev.imageUrl.filter((_, i) => i !== index),
              imageFiles: prev.imageFiles.filter((_, i) => i !== index),
            }))
          }
        >
          Remove
        </button>
      </div>
    ))}
  </div>
)}

                  </div>
                  <div className="form-group">
                    <label>Product Video/360 View</label>
                    <input
                      type="file"
                      name="videoFile"
                      onChange={handleFileChange}
                      accept="video/*"
                    />
                    {formValues.videoUrl && (
                      <div className="file-preview">
                        <video
                          src={formValues.videoUrl}
                          controls
                          className="video-preview"
                        />
                        <button
                          type="button"
                          className="remove-file-btn"
                          onClick={() => setFormValues(prev => ({
                            ...prev,
                            videoUrl: "",
                            videoFile: null
                          }))}
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="modal-actions">
                  <button type="submit" className="btn-primary" disabled={isLoading}>
                    {isLoading ? "Processing..." : editProduct ? "Save Changes" : "Add Product"}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="btn-secondary"
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showVideoModal && (
          <div className="video-modal-overlay">
            <div className="video-modal">
              <button className="close-video-modal" onClick={closeVideoModal}>
                &times;
              </button>
              <video
                src={currentVideoUrl}
                controls
                autoPlay
                className="fullscreen-video"
              />
            </div>
          </div>
        )}

 {showImageModal && currentImageUrl && (
  <div className="image-modal-overlay" onClick={closeImageModal}>
    <div
      className="image-modal-content"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="close-image-modal"
        onClick={closeImageModal}
      >
        &times;
      </button>

      {Array.isArray(currentImageUrl) ? (
        // ✅ If multiple images, show them in grid
        <div
          className="modal-image-grid"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            justifyContent: "center",
            padding: "10px"
          }}
        >
          {currentImageUrl.map((url, index) => (
            <img
              key={index}
              src={url}
              alt={`Preview ${index + 1}`}
              className="modal-image"
              style={{
                width: "250px",
                height: "250px",
                objectFit: "contain",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.3)"
              }}
            />
          ))}
        </div>
      ) : (
        // ✅ Fallback if single image only
        <img
          src={currentImageUrl}
          alt="Preview"
          className="modal-image"
          style={{
            width: "300px",
            height: "300px",
            objectFit: "contain",
            borderRadius: "8px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.3)"
          }}
        />
      )}
    </div>
  </div>
)}



        {showJsonModal && (
          <div className="modal-overlay">
            <div className="json-modal">
              <div className="modal-header">
                <h3>Full Product Details</h3>
                <button
                  className="close-modal"
                  onClick={() => setShowJsonModal(false)}
                >
                  &times;
                </button>
              </div>
              <div className="json-content">
                <pre>{JSON.stringify(jsonData, null, 2)}</pre>
              </div>
            </div>
          </div>
        )}

      {activePage === "orders" && (
  <div className="orders-container">
    <h2>Orders</h2>
    <div className="table-responsive">
      <table className="orders-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Email</th>
            <th>Full Name</th>
            <th>Contact</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Address</th>
            <th>Items</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.length > 0 ? (
            orders.map((orderItem) => (
              <tr key={orderItem.id}>
                <td>{orderItem.id}</td>
                <td>{orderItem.email}</td>
                <td>{orderItem.full_name}</td>
                <td>{orderItem.contact_number}</td>
                <td>₹{orderItem.total_amount}</td>
                <td>{orderItem.payment_method}</td>
                <td>{renderStatusBadge(orderItem.status || 'pending')}</td>
                <td className="address-cell">
  <div>{orderItem.address || "No address"}</div>
  {orderItem.landmark && <div>Landmark: {orderItem.landmark}</div>}
  {orderItem.pin_code && <div>Pin: {orderItem.pin_code}</div>}
</td>

                <td className="items-cell">
                  {orderItem.items && orderItem.items.map((item, index) => (
                    <div
                      key={index}
                      className="clickable-item"
                      onClick={() => showOrderItemDetails(item)}
                    >
                      {item.name} (Qty: {item.quantity})
                      <FaInfoCircle className="info-icon" />
                    </div>
                  ))}
                </td>
                <td>{new Date(orderItem.created_at).toLocaleDateString()}</td>
                <td className="order-actions">
  <select
    value={orderItem.status || "Order Placed"}
    onChange={(e) => handleOrderStatusChange(orderItem.id, e.target.value)}
    disabled={isLoading}
    className="status-dropdown"
  >
    {orderStatuses.map((status) => (
      <option key={status} value={status}>
        {status}
      </option>
    ))}
  </select>
</td>

              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="11" className="no-data">No orders available.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
)}
    

        {activePage === "returns" && (
          <div className="returns-container">
            <div className="returns-header">
              <h2>Order Returns</h2>
            </div>

            <div className="table-responsive">
              <table className="returns-table">
                <thead>
                  <tr>
                    <th>Return ID</th>
                    <th>Order ID</th>
                    <th>Customer Email</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Request Date</th>
                    <th>Processed Date</th>
                    <th>Refund Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {returns.length > 0 ? (
                    returns.map((returnItem) => (
                      <tr key={returnItem.id}>
                        <td>{returnItem.id}</td>
                        <td
                          className="clickable"
                          onClick={() => {
                            setJsonData(returnItem);
                            setShowJsonModal(true);
                          }}
                        >
                          {returnItem.order_id}
                          <FaInfoCircle className="info-icon" />
                        </td>
                        <td>{returnItem.user_email}</td>
                        <td>{returnItem.return_reason}</td>
                        <td>{renderReturnStatusBadge(returnItem.status)}</td>
                        <td>{new Date(returnItem.created_at).toLocaleDateString()}</td>
                        <td>
                          {returnItem.processed_at ?
                            new Date(returnItem.processed_at).toLocaleDateString() :
                            'Not processed'}
                        </td>
                        <td>
                          {returnItem.refund_amount ?
                            `₹${returnItem.refund_amount}` :
                            'N/A'}
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="action-btn view-btn"
                              onClick={() => {
                                setSelectedReturn(returnItem);
                                setShowReturnModal(true);
                              }}
                            >
                              <FaExchangeAlt />
                              Process
                            </button>
                            <button
                              className="action-btn pdf-btn"
                              onClick={() => generateReturnPDF(returnItem)}
                            >
                              <FaFilePdf /> PDF
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" className="no-data">
                        No return requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {showReturnModal && selectedReturn && (
              <div className="modal-overlay">
                <div className="modal">
                  <div className="modal-header">
                    <h3>Process Return Request</h3>
                    <button
                      className="close-modal"
                      onClick={() => setShowReturnModal(false)}
                    >
                      &times;
                    </button>
                  </div>

                  <div className="return-details">
                    <p><strong>Return ID:</strong> {selectedReturn.id}</p>
                    <p><strong>Order ID:</strong> {selectedReturn.order_id}</p>
                    <p><strong>Customer Email:</strong> {selectedReturn.user_email}</p>
                    <p><strong>Reason:</strong> {selectedReturn.return_reason}</p>
                    <p><strong>Current Status:</strong> {selectedReturn.status}</p>

                    {selectedReturn.detailed_reason && (
                      <div className="detailed-reason">
                        <p><strong>Detailed Reason:</strong></p>
                        <p>{selectedReturn.detailed_reason}</p>
                      </div>
                    )}

                    {selectedReturn.images && (() => {
  let images = [];

  if (typeof selectedReturn.images === "string") {
    try {
      images = JSON.parse(selectedReturn.images);
    } catch (e) {
      console.warn("Invalid images JSON:", selectedReturn.images);
    }
  } else if (Array.isArray(selectedReturn.images)) {
    images = selectedReturn.images;
  }

  return (
    images.length > 0 && (
      <div className="return-images">
        <p><strong>Images:</strong></p>
        <div className="image-grid">
          {images.map((img, index) => (
            <img
              key={index}
              src={img}
              alt={`Return evidence ${index + 1}`}
              className="return-image"
            />
          ))}
        </div>
      </div>
    )
  );
})()}

                  </div>

                  <div className="form-group">
                    <label>Action</label>
                    <select
                      value={returnAction}
                      onChange={(e) => setReturnAction(e.target.value)}
                      required
                    >
                      <option value="">Select action</option>
                      <option value="approved">Approve Return</option>
                      <option value="rejected">Reject Return</option>
                      <option value="refunded">Process Refund</option>
                      <option value="completed">Mark as Completed</option>
                    </select>
                  </div>

                  {returnAction === 'refunded' && (
                    <div className="form-group">
                      <label>Refund Amount (₹)</label>
                      <input
                        type="number"
                        value={selectedReturn.refund_amount || ''}
                        onChange={(e) => setSelectedReturn({
                          ...selectedReturn,
                          refund_amount: parseFloat(e.target.value) || 0
                        })}
                        min="0"
                        step="0.01"
                      />
                    </div>
                  )}

                  <div className="form-group">
                    <label>Notes</label>
                    <textarea
                      value={returnNotes}
                      onChange={(e) => setReturnNotes(e.target.value)}
                      placeholder="Add any notes about this return..."
                      rows="3"
                    />
                  </div>

                  <div className="modal-actions">
                    <button
                      className="btn-primary"
                      onClick={() => handleReturnStatusUpdate(
                        selectedReturn.id,
                        returnAction
                      )}
                      disabled={!returnAction || isLoading}
                    >
                      {isLoading ? 'Processing...' : 'Submit'}
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => setShowReturnModal(false)}
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {activePage === "settings" && (
          <div className="settings-container">
            <h2>Account Settings</h2>
            <div className="settings-form">
              <div className="form-group">
                <label>Email ID</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Old Password</label>
                <input
                  type="password"
                  placeholder="Enter old password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength="6"
                />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength="6"
                />
              </div>
              {message && <p className="success-message">{message}</p>}
              {error && <p className="error-message">{error}</p>}
              <button
                onClick={handlePasswordUpdate}
                disabled={isLoading}
                className="update-password-btn"
              >
                {isLoading ? "Updating..." : "Update Password"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManufacturerDashboard;