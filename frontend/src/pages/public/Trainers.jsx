import React from 'react'
import Header from '../../components/Header'
import TrainerList from '../../components/TrainerList'
import { useState } from 'react'
import { useEffect } from 'react'
import { getAllApprovedTrainer } from '../../api/public.trainer'
import { MdSearch } from 'react-icons/md'


const Trainers = () => {

     const [trainers, setTrainers] = useState([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState("");

      const [pages,setPages] = useState(1);
      const [totalPages,setTotalPages] = useState(1);
      const [search, setSearch] = useState("");
      const [searchQuery, setSearchQuery] = useState("");
    
      const getTrainers = async (searchTerm = "") => {
        try {
          setLoading(true);
          setError("");

          const approvedTrainer = await getAllApprovedTrainer({
            limit: 10,
            page: pages,
            search: searchTerm
          });
    
          setTrainers(approvedTrainer.approvedTrainer || []);
          setTotalPages(approvedTrainer.totalPages || 1);
          console.log("Approved trainers:", approvedTrainer);
        } catch (err) {
          console.error("Failed to fetch trainers:", err);
          setError(err.message || "Failed to load trainers");
        } finally {
          setLoading(false);
        }
      };
    
      useEffect(() => {
        getTrainers(searchQuery);
      }, [pages, searchQuery]);

      const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPages(1); // Reset to first page when searching
        setSearchQuery(search);
      };

      const handleClearSearch = () => {
        setSearch("");
        setSearchQuery("");
        setPages(1);
      };

  return (
    <div>
        <Header/>
        
        {/* Search Section */}
        <div className="bg-linear-to-r from-yellow-50 to-orange-50 py-8 border-b">
          <div className="max-w-6xl mx-auto px-6">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Find Your Trainer</h1>
            
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <div className="flex-1 relative">
                <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by trainer name or email..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 transition"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition font-semibold"
              >
                Search
              </button>
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition font-semibold"
                >
                  Clear
                </button>
              )}
            </form>

            {searchQuery && (
              <p className="mt-4 text-gray-600">
                Results for: <span className="font-semibold text-yellow-700">"{searchQuery}"</span>
              </p>
            )}
          </div>
        </div>

        <TrainerList trainers={trainers} loading={loading} error={error} />

        {/* pagination */}
            <div className="flex justify-center mt-6">
                <button
                    onClick={() => setPages((prev) => Math.max(prev - 1, 1))}
                    disabled={pages === 1}
                >
                    Previous
                </button>
                <span className="mx-4">Page {pages} of {totalPages}</span>
                <button
                    onClick={() => setPages((prev) => Math.min(prev + 1, totalPages))}
                    disabled={pages === totalPages}
                >
                    Next
                </button>
            </div>
    </div>
  )
}

export default Trainers