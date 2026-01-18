import React, { useEffect, useState } from "react";
import TrainerList from "../components/TrainerList";
// import { fetchTrainers } from "../services/trainers";

export default function OurTrainer() {
//   const [trainers, setTrainers] = useState([]);

  const trainers = [
    {
        id: 1,
        name: "John Doe",
        specialty: "Yoga Instructor",
        rating: 4.8,
    },
    {
        id: 2,
        name: "Jane Smith",
        specialty: "Personal Trainer",
        rating: 4.6,
    }
  ]

  useEffect(() => {
    return () => {};
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Our Trainers</h1>
        <p className="text-sm text-slate-500">Browse trainers and start chat or calls</p>
      </header>

      {/* <TrainerList trainers={trainers} /> */}
    </div>
  );
}