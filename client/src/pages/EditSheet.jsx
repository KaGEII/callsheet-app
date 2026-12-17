
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSheet, updateSheet } from '../services/sheetApi';
import { Film, Plus, Trash2, Users, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EditSheet() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [shootDate, setShootDate] = useState('');
  const [location, setLocation] = useState('');
  const [generalCallTime, setGeneralCallTime] = useState('');
  const [scenes, setScenes] = useState([]);
  const [cast, setCast] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Load existing call sheet
  useEffect(() => {
    const fetchSheet = async () => {
      try {
        const result = await getSheet(id);
        const sheet = result.data;

        setShootDate(sheet.shootDate);
        setLocation(sheet.location);
        setGeneralCallTime(sheet.generalCallTime);
        setScenes(sheet.scenes || []);
        setCast(sheet.cast || []);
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

  const addScene = () => {
    setScenes(current => [
      ...current,
      { sceneNumber: '', description: '', time: '' }
    ]);
  };

  const updateScene = (index, field, value) => {
    setScenes(current => current.map((scene, i) =>
      i === index ? { ...scene, [field]: value } : scene
    ));
  };

  const removeScene = (index) => {
    setScenes(current => current.filter((_, i) => i !== index));
  };

  const addCastMember = () => {
    setCast(current => [
      ...current,
      { name: '', character: '', callTime: '' }
    ]);
  };

  const updateCastMember = (index, field, value) => {
    setCast(current => current.map((member, i) =>
      i === index ? { ...member, [field]: value } : member
    ));
  };

  const removeCastMember = (index) => {
    setCast(current => current.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      await updateSheet(id, {
        shootDate,
        location,
        generalCallTime,
        scenes: scenes.map(({ sceneNumber, description, time }) => ({
          sceneNumber,
          description,
          time
        })),
        cast: cast.map(({ name, character, callTime }) => ({
          name,
          character,
          callTime
        }))
      });

      navigate(`/sheet/${id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update call sheet.'
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100';

  const labelClass =
    'mb-1.5 block text-sm font-medium text-slate-700';

  if (loading) {
    return <main className="p-10 text-center">Loading call sheet...</main>;
  }

  if (error && !shootDate) {
    return (
      <main className="mx-auto max-w-xl p-10">
        <p role="alert" className="text-red-600">{error}</p>
        <Link to="/" className="mt-4 inline-block text-yellow-400">
          Back to dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-yellow-400"
        >
          <ArrowLeft size={16} /> Back to dashboard
        </Link>

        <header className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-yellow-400">
            <Film size={25} />
            <span className="font-semibold tracking-wide">CALLSHEET</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">
            Edit call sheet
          </h1>
          <p className="mt-2 text-slate-600">
            Update your shoot details, scenes and cast.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold">Shoot details</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Shoot date</label>
                <input
                  className={inputClass}
                  type="date"
                  value={shootDate}
                  onChange={e => setShootDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>General call time</label>
                <input
                  className={inputClass}
                  type="time"
                  value={generalCallTime}
                  onChange={e => setGeneralCallTime(e.target.value)}
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Shoot location</label>
                <input
                  className={inputClass}
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  required
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Film size={19} /> Scenes
              </h2>
              <button
                type="button"
                onClick={addScene}
                className="flex items-center gap-1 rounded-lg bg-yellow-400 px-3 py-2 text-sm font-medium "
              >
                <Plus size={16} /> Add scene
              </button>
            </div>

            {scenes.map((scene, index) => (
              <div key={scene._id || index} className="mb-4 rounded-lg border border-slate-200 p-4">
                <div className="mb-3 flex justify-between">
                  <span className="text-sm font-semibold">Scene {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeScene(index)}
                    aria-label={`Remove scene ${index + 1}`}
                    className="text-red-500"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Scene number</label>
                    <input
                      className={inputClass}
                      value={scene.sceneNumber}
                      onChange={e => updateScene(index, 'sceneNumber', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Scene time</label>
                    <input
                      className={inputClass}
                      type="time"
                      value={scene.time}
                      onChange={e => updateScene(index, 'time', e.target.value)}
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Description</label>
                    <input
                      className={inputClass}
                      value={scene.description}
                      onChange={e => updateScene(index, 'description', e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            ))}

            {scenes.length === 0 && (
              <p className="text-sm text-slate-500">No scenes added.</p>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Users size={19} /> Cast
              </h2>
              <button
                type="button"
                onClick={addCastMember}
                className="flex items-center gap-1 rounded-lg bg-yellow-400 px-3 py-2 text-sm font-medium"
              >
                <Plus size={16} /> Add cast
              </button>
            </div>

            {cast.map((member, index) => (
              <div key={member._id || index} className="mb-4 rounded-lg border border-slate-200 p-4">
                <div className="mb-3 flex justify-between">
                  <span className="text-sm font-semibold">Cast member {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeCastMember(index)}
                    aria-label={`Remove cast member ${index + 1}`}
                    className="text-red-500"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Actor name</label>
                    <input
                      className={inputClass}
                      value={member.name}
                      onChange={e => updateCastMember(index, 'name', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Character</label>
                    <input
                      className={inputClass}
                      value={member.character}
                      onChange={e => updateCastMember(index, 'character', e.target.value)}
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Call time</label>
                    <input
                      className={inputClass}
                      type="time"
                      value={member.callTime}
                      onChange={e => updateCastMember(index, 'callTime', e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            ))}

            {cast.length === 0 && (
              <p className="text-sm text-slate-500">No cast members added.</p>
            )}
          </section>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-yellow-400 px-5 py-3 font-semibold text-white hover:bg-yellow-500 disabled:opacity-60"
          >
            {saving ? 'Saving changes...' : 'Save changes'}
          </button>
        </form>
      </div>
    </main>
  );
}
