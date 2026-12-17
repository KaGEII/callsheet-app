
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {createSheet,saveEditToken} from '../services/sheetApi';
import { Plus, Trash2, Film, Users } from 'lucide-react';
import { ArrowLeft } from 'lucide-react';
export default function CreateSheet() {
  const navigate = useNavigate();

  const [shootDate, setShootDate] = useState('');
  const [location, setLocation] = useState('');
  const [generalCallTime, setGeneralCallTime] = useState('');
  const [scenes, setScenes] = useState([]);
  const [cast, setCast] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addScene = () => {
    setScenes([
      ...scenes,
      { sceneNumber: '', description: '', time: '' }
    ]);
  };

  const updateScene = (index, field, value) => {
    setScenes(scenes.map((scene, i) =>
      i === index ? { ...scene, [field]: value } : scene
    ));
  };

  const removeScene = (index) => {
    setScenes(scenes.filter((_, i) => i !== index));
  };

  const addCastMember = () => {
    setCast([
      ...cast,
      { name: '', character: '', callTime: '' }
    ]);
  };

  const updateCastMember = (index, field, value) => {
    setCast(cast.map((member, i) =>
      i === index ? { ...member, [field]: value } : member
    ));
  };

  const removeCastMember = (index) => {
    setCast(cast.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await createSheet({
        shootDate,
        location,
        generalCallTime,
        scenes,
        cast
      });

      const sheetId = result.data?._id || result._id;

    if (!sheetId || !result.editToken) {
        throw new Error('Sheet created, but the edit key was not returned.');
    }

saveEditToken(sheetId, result.editToken);

      if (!sheetId) {
        throw new Error('The server did not return a call sheet ID.');
      }

      navigate(`/sheet/${sheetId}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Could not create your call sheet. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100';

  const labelClass =
    'mb-1.5 block text-sm font-medium text-slate-700';

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      
      <div className="mx-auto max-w-3xl">
        <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-yellow-600 transition-colors">
        <ArrowLeft size={16} />
        Back to dashboard
      </Link>
        <header className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-yellow-400">
            <Film size={25} />
            <span className="font-semibold tracking-wide">CALLSHEET</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Create a call sheet
          </h1>

          <p className="mt-2 text-slate-600">
            Organise your shoot day, scenes and cast in one place.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
        
          {/* Shoot details */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold text-slate-900">
              Shoot details
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Shoot date</label>
                <input
                  className={inputClass}
                  type="date"
                  value={shootDate}
                  onChange={(e) => setShootDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>General call time</label>
                <input
                  className={inputClass}
                  type="time"
                  value={generalCallTime}
                  onChange={(e) => setGeneralCallTime(e.target.value)}
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Shoot location</label>
                <input
                  className={inputClass}
                  type="text"
                  placeholder="e.g. Studio 4, Kochi"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
            </div>
          </section>

          {/* Scenes */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                  <Film size={19} /> Scenes
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add the scenes planned for this shoot.
                </p>
              </div>

              <button
                type="button"
                onClick={addScene}
                className="flex items-center gap-1 rounded-lg bg-yellow-400 px-3 py-2 text-sm font-medium  hover:bg-yellow-500"
              >
                <Plus size={16} /> Add scene
              </button>
            </div>

            {scenes.length === 0 && (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                No scenes added yet.
              </p>
            )}

            <div className="space-y-4">
              {scenes.map((scene, index) => (
                <div key={index} className="rounded-lg border border-slate-200 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-700">
                      Scene {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeScene(index)}
                      aria-label={`Remove scene ${index + 1}`}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Scene number</label>
                      <input
                        className={inputClass}
                        placeholder="e.g. 01"
                        value={scene.sceneNumber}
                        onChange={(e) => updateScene(index, 'sceneNumber', e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Scene time</label>
                      <input
                        className={inputClass}
                        type="time"
                        value={scene.time}
                        onChange={(e) => updateScene(index, 'time', e.target.value)}
                        required
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>Description</label>
                      <input
                        className={inputClass}
                        placeholder="Brief description of the scene"
                        value={scene.description}
                        onChange={(e) => updateScene(index, 'description', e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Cast */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                  <Users size={19} /> Cast
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add cast members and their individual call times.
                </p>
              </div>

              <button
                type="button"
                onClick={addCastMember}
                className="flex items-center gap-1 rounded-lg bg-yellow-400 px-3 py-2 text-sm font-medium  hover:bg-yellow-500"
              >
                <Plus size={16} /> Add cast
              </button>
            </div>

            {cast.length === 0 && (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                No cast members added yet.
              </p>
            )}

            <div className="space-y-4">
              {cast.map((member, index) => (
                <div key={index} className="rounded-lg border border-slate-200 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-700">
                      Cast member {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeCastMember(index)}
                      aria-label={`Remove cast member ${index + 1}`}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Actor name</label>
                      <input
                        className={inputClass}
                        placeholder="e.g. Alex Thomas"
                        value={member.name}
                        onChange={(e) => updateCastMember(index, 'name', e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Character</label>
                      <input
                        className={inputClass}
                        placeholder="e.g. Detective"
                        value={member.character}
                        onChange={(e) => updateCastMember(index, 'character', e.target.value)}
                        required
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>Call time</label>
                      <input
                        className={inputClass}
                        type="time"
                        value={member.callTime}
                        onChange={(e) => updateCastMember(index, 'callTime', e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-yellow-400 px-5 py-3 font-semibold  shadow-sm transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating call sheet...' : 'Create call sheet'}
          </button>

        </form>
      </div>
    </main>
  );
}
