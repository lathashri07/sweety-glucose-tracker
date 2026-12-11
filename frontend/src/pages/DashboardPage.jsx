import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus } from 'lucide-react';
import { getErrorMessage } from '../api/client';
import {
  createReadingRequest,
  deleteReadingRequest,
  fetchReadingsRequest,
  updateReadingRequest,
} from '../api/readings.api';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import DailySlotTracker from '../components/DailySlotTracker';
import ReadingFormModal from '../components/ReadingFormModal';
import ReadingsTable from '../components/ReadingsTable';
import { useAuth } from '../context/AuthContext';
import { getTodayDateString } from '../utils/date';
import { SLOTS } from '../utils/glucose';

export default function DashboardPage() {
  const { user } = useAuth();

  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [slotFilter, setSlotFilter] = useState('');

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [dayReadings, setDayReadings] = useState([]);
  const [allReadings, setAllReadings] = useState([]);
  const [loadingDay, setLoadingDay] = useState(true);
  const [loadingAll, setLoadingAll] = useState(true);

  const [pageError, setPageError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Add/Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [modalDefaultSlot, setModalDefaultSlot] = useState('morning_fasting');
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete modal state
  const [readingToDelete, setReadingToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDayReadings = useCallback(async (date) => {
    setLoadingDay(true);
    try {
      const res = await fetchReadingsRequest({ date });
      setDayReadings(res.data || []);
    } catch (err) {
      setPageError(getErrorMessage(err, 'Failed to load daily readings.'));
    } finally {
      setLoadingDay(false);
    }
  }, []);

  const loadAllReadings = useCallback(async (slot, targetPage) => {
  setLoadingAll(true);
  try {
    const params = { page: targetPage, limit: 20 };
    if (slot) params.slot = slot;
    const res = await fetchReadingsRequest(params);
    const rows = res.data || [];
    setAllReadings(rows);
    setPagination(res.pagination || null);

    if (rows.length === 0 && targetPage > 1) {
      setPage(targetPage - 1);
    }
  } catch (err) {
    setPageError(getErrorMessage(err, 'Failed to load reading history.'));
  } finally {
    setLoadingAll(false);
  }
}, []);

  useEffect(() => {
    loadDayReadings(selectedDate);
  }, [selectedDate, loadDayReadings]);

  useEffect(() => {
    loadAllReadings(slotFilter, page);
  }, [slotFilter, page, loadAllReadings]);

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const refreshData = async () => {
    await Promise.all([
      loadDayReadings(selectedDate),
      loadAllReadings(slotFilter, page),
    ]);
  };

  const openAddModal = (slot = 'morning_fasting') => {
    setEditingReading(null);
    setModalDefaultSlot(slot);
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (reading) => {
    setEditingReading(reading);
    setModalDefaultSlot(reading.slot);
    setModalError('');
    setModalOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    setModalError('');
    try {
      if (editingReading) {
        await updateReadingRequest(editingReading.id, payload);
        showToast('Reading updated successfully.');
      } else {
        await createReadingRequest(payload);
        showToast('Reading saved successfully.');
      }
      setModalOpen(false);
      await refreshData();
    } catch (err) {
      setModalError(getErrorMessage(err, 'Could not save reading.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!readingToDelete) return;
    setDeleting(true);
    setPageError('');
    try {
      await deleteReadingRequest(readingToDelete.id);
      setReadingToDelete(null);
      showToast('Reading deleted.');
      await refreshData();
    } catch (err) {
      setPageError(getErrorMessage(err, 'Could not delete reading.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Track up to 4 daily glucose readings across your meal slots.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const firstOpenSlot = SLOTS.find(
              (s) => !dayReadings.some((r) => r.slot === s.key)
            );
            openAddModal(firstOpenSlot ? firstOpenSlot.key : 'morning_fasting');
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-tulasi-600 tulasi-shine px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Reading</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-tulasi-200 bg-tulasi-50 px-4 py-3 text-sm font-medium text-tulasi-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {pageError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{pageError}</span>
        </div>
      )}

      <DailySlotTracker
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        dayReadings={dayReadings}
        loading={loadingDay}
        onAddForSlot={openAddModal}
      />

      <ReadingsTable
        readings={allReadings}
        loading={loadingAll}
        slotFilter={slotFilter}
        onSlotFilterChange={(newSlot) => {
            setSlotFilter(newSlot);
            setPage(1);
      }}
        pagination={pagination}
        onPageChange={setPage}
        onEdit={openEditModal}
        onDelete={setReadingToDelete}
      />

      <ReadingFormModal
        isOpen={modalOpen}
        initialReading={editingReading}
        defaultDate={selectedDate}
        defaultSlot={modalDefaultSlot}
        serverError={modalError}
        isSubmitting={submitting}
        onSubmit={handleFormSubmit}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDeleteModal
        reading={readingToDelete}
        isDeleting={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setReadingToDelete(null)}
      />
    </div>
  );
}