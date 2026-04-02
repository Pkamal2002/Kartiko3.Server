import Order from '../models/Order.js';
import User from '../models/User.js';
import Product from '../models/Product.js';

// @desc    Get dashboard analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getAnalytics = async (req, res, next) => {
    try {
        const totalUsers = await User.countDocuments({});
        const totalProducts = await Product.countDocuments({});
        const totalOrders = await Order.countDocuments({});

        const orders = await Order.find({});
        const totalRevenue = orders.reduce((acc, order) => acc + (order.isPaid ? order.totalPrice : 0), 0);

        // Calculate sales by month for the chart
        // Aggregate orders by month
        const salesByMonth = await Order.aggregate([
            {
                $match: { isPaid: true } // Only count paid orders for revenue history
            },
            {
                $group: {
                    _id: { $month: "$createdAt" },
                    totalSales: { $sum: "$totalPrice" }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        // Format to month names
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const revenueChartData = salesByMonth.map(item => ({
            name: monthNames[item._id - 1],
            revenue: item.totalSales
        }));

        res.json({
            totalUsers,
            totalProducts,
            totalOrders,
            totalRevenue,
            revenueChartData
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get top-level system telemetry for Super Admin
// @route   GET /api/admin/telemetry
// @access  Private/SuperAdmin
export const getSystemTelemetry = async (req, res, next) => {
    try {
        const totalUsers = await User.countDocuments({});
        const totalProducts = await Product.countDocuments({});
        const totalOrders = await Order.countDocuments({});
        
        const superAdmins = await User.countDocuments({ role: 'super_admin' });
        const admins = await User.countDocuments({ role: 'admin' });
        const customers = await User.countDocuments({ role: 'customer' });

        const paidOrders = await Order.find({ isPaid: true });
        const totalRevenue = paidOrders.reduce((acc, order) => acc + order.totalPrice, 0);

        // Simulated system metrics
        const telemetry = {
            stats: {
                totalUsers,
                totalProducts,
                totalOrders,
                totalRevenue,
                roleBreakdown: { superAdmins, admins, customers }
            },
            health: {
                serverUptime: '99.99%',
                apiLatency: `${Math.floor(Math.random() * 50) + 10}ms`,
                dbStatus: 'CONNECTED',
                memoryUsage: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`
            }
        };

        res.json(telemetry);
    } catch (error) {
        next(error);
    }
};
