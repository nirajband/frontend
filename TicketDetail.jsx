"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [response, setResponse] = useState('');
  const [submittingResponse, setSubmittingResponse] = useState(false);

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const fetchTicket = async () => {
    try {
      const response = await api.get(`/tickets/${id}`);
      setTicket(response.data);
    } catch (error) {
      console.error('Failed to fetch ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitResponse = async () => {
    if (!response.trim()) return;

    setSubmittingResponse(true);
    try {
      await api.post(`/tickets/${id}/response`, { response });
      setResponse('');
      fetchTicket(); // Refresh ticket data
    } catch (error) {
      console.error('Failed to submit response:', error);
    } finally {
      setSubmittingResponse(false);
    }
  };

  const updateStatus = async (status) => {
    try {
      await api.patch(`/tickets/${id}/status`, { status });
      fetchTicket();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'in-progress': return 'text-blue-600 bg-blue-100';
      case 'assigned': return 'text-purple-600 bg-purple-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-800">Ticket not found</h2>
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">{ticket.title}</h1>
            <p className="text-gray-600">Ticket #{ticket._id.slice(-6)}</p>
          </div>
          <div className="flex space-x-2">
            <span className={`px-3 py-1 text-sm font-semibold rounded-full ${getPriorityColor(ticket.priority)}`}>
              {ticket.priority} priority
            </span>
            <span className={`px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(ticket.status)}`}>
              {ticket.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-700">Category:</span>
            <p className="text-gray-600">{ticket.category}</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">Submitted by:</span>
            <p className="text-gray-600">{ticket.userName} ({ticket.userEmail})</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">Created:</span>
            <p className="text-gray-600">{new Date(ticket.createdAt).toLocaleString()}</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">Assigned to:</span>
            <p className="text-gray-600">{ticket.assignedTo?.name || 'Unassigned'}</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">Last updated:</span>
            <p className="text-gray-600">{new Date(ticket.updatedAt).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* AI Summary */}
      {ticket.aiSummary && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">AI Analysis</h3>
          <p className="text-blue-700">{ticket.aiSummary}</p>
        </div>
      )}

      {/* Description */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Description</h3>
        <div className="prose max-w-none">
          <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
        </div>
      </div>

      {/* Responses */}
      {ticket.responses && ticket.responses.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Responses</h3>
          <div className="space-y-4">
            {ticket.responses.map((resp, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium text-gray-800">{resp.author}</span>
                  <span className="text-sm text-gray-500">
                    {new Date(resp.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{resp.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Response Form (for moderators) */}
      {user?.role === 'moderator' && ticket.status !== 'resolved' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Add Response</h3>
          <textarea
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            placeholder="Type your response here..."
            rows="4"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
          <div className="flex justify-between items-center mt-4">
            <div className="flex space-x-2">
              {ticket.status === 'assigned' && (
                <button
                  onClick={() => updateStatus('in-progress')}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  Start Working
                </button>
              )}
              {ticket.status === 'in-progress' && (
                <button
                  onClick={() => updateStatus('resolved')}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  Mark as Resolved
                </button>
              )}
            </div>
            <button
              onClick={submitResponse}
              disabled={!response.trim() || submittingResponse}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors duration-200 disabled:opacity-50"
            >
              {submittingResponse ? 'Submitting...' : 'Submit Response'}
            </button>
          </div>
        </div>
      )}

      {/* Back Button */}
      <div className="text-center">
        <button
          onClick={() => navigate(-1)}
          className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors duration-200"
        >
          Back
        </button>
      </div>
    </div>
  );
};

export default TicketDetail;
