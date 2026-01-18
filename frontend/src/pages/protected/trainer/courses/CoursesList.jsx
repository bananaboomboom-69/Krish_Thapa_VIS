import React from 'react'
import { useNavigate } from 'react-router-dom'

const CoursesList = () => {
    const navigate = useNavigate();

    const courses = [
        { id: 1, title: 'Course 1', description: 'Description for Course 1' },
        { id: 2, title: 'Course 2', description: 'Description for Course 2' },
        { id: 3, title: 'Course 3', description: 'Description for Course 3' },
    ]
    const handleCourse = (courseId) => {
        // Logic to navigate to course details page
        navigate(`/trainer/courses/${courseId}`, { replace: false });
        // replace false to allow going back
    }
  return (
    <div className='p-4'>
      {courses.map(course => (
        <div key={course.id} className='mb-4 p-4 border border-gray-300 rounded'>
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          <button className='mt-2 bg-blue-500 text-white py-1 px-4 rounded' onClick={() => {handleCourse(course.id)}}>Manage Course</button>
        </div>
      ))}
    </div>
  )
}

export default CoursesList