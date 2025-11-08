import React, { useEffect, useState } from "react";
import axios from "axios";
import styles from "./PassengerList.module.css"; // 👈 import CSS module

const PassengerList = () => {
  const [passengers, setPassengers] = useState([]);

  const fetchPassengers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/users/passengers");
      setPassengers(res.data);
    } catch (error) {
      console.error("Failed to fetch passengers:", error);
    }
  };

  const deletePassenger = async (id) => {
    if (!window.confirm("Are you sure you want to delete this passenger?")) return;
    try {
      await axios.delete(`http://localhost:5000/userregister/${id}`);
      fetchPassengers();
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const toggleBlock = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'blocked' : 'active';
      await axios.put(`http://localhost:5000/userregister/${id}`, { status: newStatus });
      fetchPassengers();
    } catch (error) {
      console.error("Block/Unblock failed:", error);
    }
  };

  useEffect(() => {
    fetchPassengers();
  }, []);

  return (
    <div className={styles.passengerContainer}>
      <h2>Passenger List</h2>
      <table className={styles.passengerTable}>
        <thead>
          <tr>
            <th>Full Name</th>
            <th>Email</th>
            <th>Mobile</th>
            <th>DOB</th>
            <th>Location</th>
            <th>Address</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {passengers.map((p) => (
            <tr key={p._id}>
              <td>{p.fullname}</td>
              <td>{p.emailid}</td>
              <td>{p.mobileno}</td>
              <td>{new Date(p.dateofbirth).toLocaleDateString()}</td>
              <td>{p.locationid?.locationname || "N/A"}</td>
              <td>{p.address}</td>
              <td>{p.status}</td>
              <td>
                <button
                  className={`${styles.actionBtn} ${p.status === "active" ? styles.block : styles.unblock}`}
                  onClick={() => toggleBlock(p._id, p.status)}
                >
                  {p.status === "active" ? "Block" : "Unblock"}
                </button>
                <button
                  className={`${styles.actionBtn} ${styles.delete}`}
                  onClick={() => deletePassenger(p._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PassengerList;
