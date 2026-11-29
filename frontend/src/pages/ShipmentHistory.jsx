import { useEffect, useState } from "react";
import { History, Search } from "lucide-react";

import API from "../services/api";
import "./ShipmentHistory.css";

function ShipmentHistory() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const fetchHistory = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/shipment-history");

            setHistory(response.data.history || []);
        } catch (error) {
            console.error("Fetch shipment history error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to load shipment history."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const filteredHistory = history.filter((item) => {
        const searchText = search.toLowerCase().trim();

        if (!searchText) {
            return true;
        }

        return (
            item.awbNumber?.toLowerCase().includes(searchText) ||
            item.status?.toLowerCase().includes(searchText) ||
            item.changedBy?.name
                ?.toLowerCase()
                .includes(searchText)
        );
    });

    return (
        <div className="history-page">
            <div className="history-header">
                <div>
                    <h1>Shipment History</h1>

                    <p>
                        Track all shipment status changes and activity.
                    </p>
                </div>
            </div>

            <div className="history-toolbar">
                <div className="history-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search by AWB, status or user..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading && (
                <div className="history-empty">
                    <History size={30} />

                    <h3>Loading history...</h3>

                    <p>
                        Please wait while shipment history is being
                        loaded.
                    </p>
                </div>
            )}

            {!loading && error && (
                <div className="history-empty">
                    <History size={30} />

                    <h3>Unable to load history</h3>

                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={fetchHistory}
                    >
                        Try Again
                    </button>
                </div>
            )}

            {!loading &&
                !error &&
                filteredHistory.length === 0 && (
                    <div className="history-empty">
                        <History size={30} />

                        <h3>No history found</h3>

                        <p>
                            No shipment activity matches your search.
                        </p>
                    </div>
                )}

            {!loading &&
                !error &&
                filteredHistory.length > 0 && (
                    <div className="history-list">
                        {filteredHistory.map((item) => (
                            <div
                                className="history-card"
                                key={item._id}
                            >
                                <div className="history-icon">
                                    <History size={19} />
                                </div>

                                <div className="history-content">
                                    <div className="history-top">
                                        <strong>
                                            {item.awbNumber}
                                        </strong>

                                        <span
                                            className={`shipment-status status-${item.status?.toLowerCase()}`}
                                        >
                                            {item.status?.replaceAll(
                                                "_",
                                                " "
                                            )}
                                        </span>
                                    </div>

                                    <p>
                                        {item.remarks ||
                                            "Shipment status updated."}
                                    </p>

                                    <div className="history-meta">
                                        <span>
                                            Changed by:{" "}
                                            {item.changedBy?.name ||
                                                "System"}
                                        </span>

                                        <span>
                                            {item.createdAt
                                                ? new Date(
                                                    item.createdAt
                                                ).toLocaleString("en-IN")
                                                : "-"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
        </div>
    );
}

export default ShipmentHistory;