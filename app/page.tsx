'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function JobBoard() {
  const router = useRouter();
  const [jobs, setJobs] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');

  const checkProfile = async () => {
    try {
      const profileRes = await fetch('/api/profile').catch(() => null);
      if (profileRes && profileRes.ok) {
        setIsLoggedIn(true);
        const profileData = await profileRes.json();
        const p = profileData.profile;
        setIsProfileComplete(
          Boolean(p && p.full_name && p.phone && p.college && p.degree && p.graduation_year)
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchJobs = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: '12' });
      if (location) params.append('location', location);
      if (jobType) params.append('job_type', jobType);

      const res = await fetch(`/api/jobs?${params}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
        setPagination(data.pagination || { page: 1, limit: 12, totalPages: 1 });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkProfile();
    fetchJobs(1);
  }, []);

  const handleApply = (job: any) => {
    if (!isLoggedIn) {
      router.push(`/login?next=/jobs/${job.id}`);
      return;
    }

    if (!isProfileComplete) {
      alert('Please complete your profile details before applying.');
      router.push('/profile');
      return;
    }

    window.open(job.apply_url, '_blank', 'noopener,noreferrer');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs(1);
  };

  const handleClearFilters = () => {
    setLocation('');
    setJobType('');
    setLoading(true);
    fetch('/api/jobs?page=1&limit=12')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setJobs(data.jobs || []);
          setPagination(data.pagination || { page: 1, limit: 12, totalPages: 1 });
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const hasFilters = Boolean(location.trim() || jobType);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div className="jobs-hero">
        <h1 className="jobs-hero-title">Xplore Opportunities</h1>
        <p className="jobs-hero-subtitle">Find the perfect role that matches your skills.</p>
      </div>

      <div className="jobs-search-wrapper">
        <form onSubmit={handleSearch} className="jobs-search-bar" role="search">
          <div className="jobs-search-field">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <input
              type="text"
              className="jobs-search-input"
              aria-label="Location"
              placeholder="Location (e.g. Remote, San Francisco)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="jobs-search-divider" aria-hidden="true" />

          <div className="jobs-search-field jobs-search-field-select">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
            </svg>
            <select
              className="jobs-search-input jobs-search-select"
              aria-label="Job Type"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
            >
              <option value="">Any Job Type</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary jobs-search-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Search</span>
          </button>
        </form>

        {hasFilters && (
          <div className="jobs-search-clear-row">
            <button type="button" className="jobs-search-clear" onClick={handleClearFilters}>
              Clear filters
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text2)' }}>Loading jobs...</div>
      ) : jobs.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text2)' }}>
          No jobs found matching your criteria.
        </div>
      ) : (
        <>
          <div className="jobs-grid">
            {jobs.map((job) => (
              <div key={job.id} className="card job-card">
                {/* 1. Name */}
                <div className="job-card-header">
                  <div style={{ minWidth: 0 }}>
                    <h2 className="job-card-title">
                      <Link href={`/jobs/${job.id}`}>
                        {job.title}
                      </Link>
                    </h2>
                    {job.company && (
                      <div className="job-card-company-name">{job.company}</div>
                    )}
                  </div>
                  {!job.is_active && (
                    <span className="badge badge-info" style={{ color: 'var(--error)', backgroundColor: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.2)', flexShrink: 0 }}>
                      Closed
                    </span>
                  )}
                </div>

                {/* 2. Brief information of job */}
                {job.description && (
                  <p className="job-card-description">{job.description}</p>
                )}

                {/* 3. Type */}
                <div className="job-card-field">
                  <span className="badge badge-info">{job.job_type}</span>
                </div>

                {/* 4. Date */}
                <div className="job-card-meta-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <span>Posted {new Date(job.created_at).toLocaleDateString()}</span>
                </div>

                {/* 5. Location */}
                <div className="job-card-meta-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{job.location || 'Not specified'}</span>
                </div>

                {/* 6. Apply and View Details */}
                <div className="job-card-footer">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!job.is_active}
                    onClick={() => handleApply(job)}
                    style={!job.is_active ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                  >
                    Apply
                  </button>
                  <Link href={`/jobs/${job.id}`} className="btn btn-outline">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
              <button
                className="btn btn-outline"
                disabled={pagination.page <= 1}
                onClick={() => fetchJobs(pagination.page - 1)}
              >
                Previous
              </button>
              <span style={{ fontSize: '0.875rem', color: 'var(--text2)' }}>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                className="btn btn-outline"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchJobs(pagination.page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
