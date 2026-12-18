
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSheet } from '../services/sheetApi';
import { Film, MapPin, Clock, CalendarDays, Users,Printer, Share2, Copy, Check, ArrowLeft } from 'lucide-react';


export default function ViewSheet() {
  const { id } = useParams();

  const [sheet, setSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

const handlePrint = () => {
  window.print();
};

const handleShare = async () => {
  const shareUrl = window.location.href;

  try {
    if (navigator.share) {
      await navigator.share({
        title: 'Call Sheet',
        text: 'View the production call sheet',
        url: shareUrl
      });
    } else {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.error('Sharing failed:', error);
    }
  }
};

  useEffect(() => {
    const fetchSheet = async () => {
      try {
        const result = await getSheet(id);
        setSheet(result.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load call sheet.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSheet();
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen grid place-items-center">
        Loading call sheet...
      </main>
    );
  }

  if (error || !sheet) {
    return (
      <main className="min-h-screen grid place-items-center p-6">
        <p className="text-red-600">{error || 'Call sheet not found.'}</p>
      </main>
    );
  }

  const formatDate = (date) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const date = new Date();
    date.setHours(Number(hours), Number(minutes));
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:py-12">
      
      <div className="mx-auto max-w-3xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <Link to="/" className="mb-3 mt-3 ml-3 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-yellow-600 transition-colors">
        <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <header className="bg-slate-950 p-6  sm:p-10">
          
          <div className="mb-6 flex flex-wrap gap-3 print:hidden">
    
  <button
    onClick={handlePrint}
    className="flex items-center gap-2 rounded-lg bg-yellow-400 px-4 py-2.5 text-sm font-semibold hover:bg-yellow-500"
  >
    <Printer size={17} />
    Print 
  </button>

  <button
    onClick={handleShare}
    className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
  >
    {copied ? <Check size={17} /> : <Share2 size={17} />}
    {copied ? 'Link copied!' : 'Share'}
  </button>

</div>
          <div className="mb-6 flex items-center gap-2 text-yellow-300">
            <Film size={22} />
            <span className="text-sm font-bold tracking-[0.2em]">
              CALLSHEET
            </span>
          </div>

          <p className="text-sm font-medium uppercase tracking-widest text-slate-400">
            Production call sheet
          </p>

          <h1 className="mt-2 text-3xl font-bold  text-white sm:text-4xl">
            Shoot Day
          </h1>

          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <div>
              <CalendarDays size={18} className="mb-2 text-yellow-300" />
              <p className="text-xs text-yellow-400">Date</p>
              <p className="mt-1 text-white font-medium">{formatDate(sheet.shootDate)}</p>
            </div>

            <div>
              <MapPin size={18} className="mb-2 text-yellow-300" />
              <p className="text-xs text-yellow-400">Location</p>
              <p className="mt-1 text-white font-medium">{sheet.location}</p>
            </div>

            <div>
              <Clock size={18} className="mb-2 text-yellow-300" />
              <p className="text-xs text-yellow-400">General call</p>
              <p className="mt-1 text-white font-medium">
                {formatTime(sheet.generalCallTime)}
              </p>
            </div>
          </div>
        </header>

        <section className="p-6 sm:p-10">
          <h2 className="mb-5 flex items-center gap-2 text-xl font-bold">
            <Film size={20} /> Shooting schedule
          </h2>

          {sheet.scenes?.length > 0 ? (
            <div className="space-y-3">
              {sheet.scenes.map((scene) => (
                <div
                  key={scene._id}
                  className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center bg-yellow-400"
                >
                  <div className="min-w-24 font-semibold">
                    {formatTime(scene.time)}
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900">
                      Scene {scene.sceneNumber}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {scene.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No scenes scheduled.</p>
          )}
        </section>

        <section className="border-t border-slate-200 p-6 sm:p-10">
          <h2 className="mb-5 flex items-center gap-2 text-xl font-bold">
            <Users size={20} /> Cast call times
          </h2>

          {sheet.cast?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-3 pr-4 font-medium">Actor</th>
                    <th className="pb-3 pr-4 font-medium">Character</th>
                    <th className="pb-3 font-medium">Call time</th>
                  </tr>
                </thead>

                <tbody>
                  {sheet.cast.map((member) => (
                    <tr key={member._id} className="border-b border-slate-100">
                      <td className="py-4 pr-4 font-semibold">
                        {member.name}
                      </td>
                      <td className="py-4 pr-4 text-slate-600">
                        {member.character}
                      </td>
                      <td className="py-4 font-semibold">
                        {formatTime(member.callTime)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No cast members added.</p>
          )}
        </section>

        <footer className="border-t border-slate-200 bg-slate-50 p-5 text-center text-xs text-slate-500">
          Generated with CallSheet
        </footer>
      </div>
    </main>
  );
}
