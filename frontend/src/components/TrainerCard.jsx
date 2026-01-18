import React from "react";

export default function TrainerCard({ trainer, onChat }) {
  return (
    <div className="bg-white rounded-2xl shadow p-5 flex flex-col">
      <div className="flex items-center gap-4">
        <img
          src={trainer.avatar}
          alt={trainer.name}
          className="w-14 h-14 rounded-full object-cover"
        />
        <div className="flex-1">
          <div className="font-semibold text-slate-900">{trainer.name}</div>
          <div className="text-xs text-slate-400">{trainer.specialty}</div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-slate-500">{trainer.location}</div>

        <div className="flex gap-2">
          <button
            onClick={onChat}
            className="text-sm bg-blue-600 text-white px-3 py-1 rounded-full hover:bg-blue-700"
          >
            Chat
          </button>
        </div>
      </div>
    </div>
  );
}