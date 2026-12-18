
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllSheets, deleteSheet, removeEditToken} from '../services/sheetApi';
import { Film, Plus, CalendarDays, MapPin,Clock, Pencil, Trash2, ExternalLink, RefreshCw } from 'lucide-react';

export default function Dashboard() {
  const [sheets, setSheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortBy, setSortBy] = useState('shoot-newest');

  const fetchSheets = async () => {
    try {
      setLoading(true);
      setError('');
      const result = await getAllSheets();
      setSheets(result.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load call sheets.'
      );
    } finally {
      setLoading(false);
    }
  };

const locations = useMemo(() => {
  return [...new Set(
    sheets.map(sheet => sheet.location).filter(Boolean)
  )].sort();
}, [sheets]);

const filteredSheets = useMemo(() => {
  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');

  let result = [...sheets];

  // Search by location or shoot date
  if (search.trim()) {
    const query = search.toLowerCase();

    result = result.filter(sheet =>
      sheet.location?.toLowerCase().includes(query) ||
      sheet.shootDate?.includes(query)
    );
  }

  // Filter by location
  if (locationFilter !== 'all') {
    result = result.filter(
      sheet => sheet.location === locationFilter
    );
  }

  // Filter by shoot date
  if (dateFilter === 'upcoming') {
    result = result.filter(
      sheet => sheet.shootDate >= todayString
    );
  } else if (dateFilter === 'past') {
    result = result.filter(
      sheet => sheet.shootDate < todayString
    );
  }

  // Sort results
  result.sort((a, b) => {
    if (sortBy === 'shoot-newest') {
      return b.shootDate.localeCompare(a.shootDate);
    }

    if (sortBy === 'shoot-oldest') {
      return a.shootDate.localeCompare(b.shootDate);
    }

    if (sortBy === 'created-newest') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }

    return 0;
  });

  return result;
}, [sheets, search, locationFilter, dateFilter, sortBy]);


  useEffect(() => {
    fetchSheets();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this call sheet?'
    );

    if (!confirmed) return;

    try {
      await deleteSheet(id);
      removeEditToken(id);

      setSheets(current => current.filter(sheet => sheet._id !== id));
      
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to delete call sheet.'
      );
    }
  };

  const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const date = new Date();
    date.setHours(Number(hours), Number(minutes));
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-black">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link to="/" className="flex items-center gap-2 font-bold text-slate-900 text-white">
            <Film className="text-white " />
            CALLSHEET
          </Link>

          <Link
            to="/create"
            className="flex items-center gap-2 rounded-lg bg-yellow-400 px-4 py-2.5 text-sm font-semibold hover:bg-yellow-500"
          >
            <Plus size={17} />
            New call sheet
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-10">


        {error && (
          <div role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

{/* Search and filter controls */}
<div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">

  <div className="mb-4">
    <label className="mb-2 block text-sm font-medium text-slate-700">
      Search call sheets
    </label>

    <input
      type="search"
      placeholder="Search by location or date..."
      value={search}
      onChange={e => setSearch(e.target.value)}
      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
    />
  </div>

  <div className="grid gap-4 sm:grid-cols-3">

    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        Location
      </label>

      <select
        value={locationFilter}
        onChange={e => setLocationFilter(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
      >
        <option value="all">All locations</option>

        {locations.map(location => (
          <option key={location} value={location}>
            {location}
          </option>
        ))}
      </select>
    </div>

    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        Shoot date
      </label>

      <select
        value={dateFilter}
        onChange={e => setDateFilter(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
      >
        <option value="all">All dates</option>
        <option value="upcoming">Upcoming shoots</option>
        <option value="past">Past shoots</option>
      </select>
    </div>

    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        Sort by
      </label>

      <select
        value={sortBy}
        onChange={e => setSortBy(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
      >
        <option value="shoot-newest">Shoot date: Newest first</option>
        <option value="shoot-oldest">Shoot date: Oldest first</option>
        <option value="created-newest">Recently created</option>
      </select>
    </div>

  </div>

  <div className="mt-4 flex justify-between items-center">
    <p className="text-xs text-slate-500">
      Showing {filteredSheets.length} of {sheets.length} call sheets
    </p>

    <button
      type="button"
      onClick={() => {
        setSearch('');
        setLocationFilter('all');
        setDateFilter('all');
        setSortBy('shoot-newest');
      }}
      className="text-sm font-medium text-yellow-400 hover:text-yellow-500"
    >
      Clear filters
    </button>
  </div>
</div>


        {loading ? (
          <p className="py-12 text-center text-slate-500">
            Loading your call sheets...
          </p>
        ) : sheets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <Film size={35} className="mx-auto text-slate-400" />
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              No call sheets yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Create your first production schedule to get started.
            </p>
            <Link
              to="/create"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-black-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus size={16} /> Create call sheet
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                {sheets.length} saved call sheet{sheets.length !== 1 ? 's' : ''}
              </p>
              <button
                onClick={fetchSheets}
                className="flex items-center gap-2 text-sm text-slate-600 hover:text-indigo-600"
              >
                <RefreshCw size={15} /> Refresh
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredSheets.map(sheet => (
                <article
                  key={sheet._id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <span className="rounded-md bg-yellow-400 px-3 py-1 text-xs font-semibold">
                      Production schedule
                    </span>
                    <span className="text-xs text-slate-400">
                      {sheet.scenes?.length || 0} scenes
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-slate-900">
                    Shoot · {formatDate(sheet.shootDate)}
                  </h2>

                  <div className="mt-4 space-y-3 text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      {formatDate(sheet.shootDate)}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin size={16} />
                      {sheet.location}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock size={16} />
                      General call: {formatTime(sheet.generalCallTime)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {sheet.cast?.length || 0} cast members
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                    <Link
                      to={`/sheet/${sheet._id}`}
                      className="flex items-center gap-1 text-sm font-medium hover:text-yellow-600"
                    >
                      <ExternalLink size={15} /> View
                    </Link>

                    <Link
                      to={`/edit/${sheet._id}`}
                      className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-yellow-500"
                    >
                      <Pencil size={15} /> Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(sheet._id)}
                      className="flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
