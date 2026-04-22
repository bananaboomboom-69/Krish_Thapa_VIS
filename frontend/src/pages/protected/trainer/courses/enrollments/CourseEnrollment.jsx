import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getCourseEnrollments } from '../../../../../api/courseEnrollment'
import { MdArrowBack, MdEmail, MdPhone } from 'react-icons/md'

const CourseEnrollment = () => {
    const navigate = useNavigate();
    const { courseId } = useParams();  // Get courseId from URL params instead of location state
    
    const [enrollments, setEnrollments] = useState([]);
    const [courseData, setCourseData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (courseId) {
            fetchEnrollments();
        }
    }, [courseId]);

    const fetchEnrollments = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getCourseEnrollments(courseId);
            setCourseData({
                courseId: response.data.courseId,
                courseName: response.data.courseName,
                totalEnrollments: response.data.totalEnrollments
            });
            setEnrollments(response.data.enrollments || []);
        } catch (err) {
            setError(err.message || 'Failed to load enrollments');
            console.error('Error fetching enrollments:', err);
        } finally {
            setLoading(false);
        }
    };

    if (!courseId) {
        return (
            <div className="p-6 bg-red-50 rounded-lg">
                <p className="text-red-700">Invalid course ID. Please select a course from the courses list.</p>
                <button
                    onClick={() => navigate('/trainer/courses')}
                    className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                    Go to Courses
                </button>
            </div>
        );
    }

    return (
        <div className="p-6 border w-full">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <button
                        onClick={() => navigate(
                            `/trainer/courses`
                        )}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-2"
                    >
                        <MdArrowBack /> Back
                    </button>
                    <h1 className='text-3xl font-bold'>{courseData?.courseName || 'Course Enrollments'}</h1>
                    <p className="text-gray-600 mt-1">Course ID: {courseId}</p>
                </div>
                <div className="bg-blue-100 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Total Enrollments</p>
                    <p className="text-3xl font-bold text-blue-600">{courseData?.totalEnrollments || 0}</p>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="mt-2 text-gray-600">Loading enrollments...</p>
                </div>
            )}

            {/* Enrollments Table */}
            {!loading && !error && (
                <div className="overflow-x-auto bg-white rounded-lg shadow">
                    {enrollments.length > 0 ? (
                        <table className='w-full border-collapse'>
                            <thead className="bg-gray-100 border-b-2 border-gray-300">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Student Name</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Contact</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Progress</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Lectures Completed</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Enrolled Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {enrollments.map((enrollment, index) => (
                                    <tr key={enrollment.id} className={`border-b ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition`}>
                                        <td className="px-6 py-4 font-medium text-gray-800">{enrollment.userName}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <MdEmail size={16} />
                                                {enrollment.email}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <MdPhone size={16} />
                                                {enrollment.contact || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                enrollment.status === 'active' 
                                                    ? 'bg-green-100 text-green-700'
                                                    : enrollment.status === 'completed'
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                                {enrollment.status.charAt(0).toUpperCase() + enrollment.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-32 bg-gray-200 rounded-full h-2">
                                                    <div 
                                                        className="bg-blue-600 h-2 rounded-full"
                                                        style={{ width: `${enrollment.progress}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-xs font-semibold text-gray-600">{enrollment.progress}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center font-semibold text-gray-800">{enrollment.completedLectures}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {new Date(enrollment.enrolledAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="p-8 text-center text-gray-500">
                            <p className="text-lg">No enrollments yet for this course</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CourseEnrollment