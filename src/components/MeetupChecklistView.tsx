"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Check,
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  Printer,
  ShoppingBasket,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  localizeMeetupContributionCategoryMeta,
  useLocale,
} from "@/lib/i18n";
import {
  getMeetupContributionCategoryMeta,
  MEETUP_CONTRIBUTION_CATEGORIES,
  type MeetupContribution,
  type MeetupContributionCategory,
  type MeetupContributionStatus,
  type NewMeetupContributionInput,
  type TripParticipant,
} from "@/types/travel";

interface MeetupChecklistViewProps {
  tripTitle: string;
  participants: TripParticipant[];
  lockedParticipantIds?: Set<string>;
  contributions: MeetupContribution[];
  onAddParticipant: (name: string) => void;
  onRenameParticipant?: (id: string, nextName: string) => void;
  onRemoveParticipant: (id: string) => void;
  onOpenAddContribution: () => void;
  onEditContribution: (contribution: MeetupContribution) => void;
  onToggleContributionStatus: (id: string) => void;
  onDeleteContribution: (id: string) => void;
  onOpenPrintAlbum: () => void;
}

export function MeetupChecklistView({
  tripTitle,
  participants,
  lockedParticipantIds,
  contributions,
  onAddParticipant,
  onRenameParticipant,
  onRemoveParticipant,
  onOpenAddContribution,
  onEditContribution,
  onToggleContributionStatus,
  onDeleteContribution,
  onOpenPrintAlbum,
}: MeetupChecklistViewProps) {
  const { locale, t } = useLocale();
  const [newParticipantName, setNewParticipantName] = useState("");
  const [editingParticipantId, setEditingParticipantId] = useState<
    string | null
  >(null);
  const [editingParticipantName, setEditingParticipantName] = useState("");
  const [participantError, setParticipantError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<
    "todos" | MeetupContributionStatus
  >("todos");
  const [categoryFilter, setCategoryFilter] = useState<
    "todas" | MeetupContributionCategory
  >("todas");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("todos");

  const participantMap = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants],
  );

  const stats = useMemo(() => {
    const total = contributions.length;
    const ready = contributions.filter((c) => c.status === "listo").length;
    const pending = total - ready;
    const percent = total > 0 ? Math.round((ready / total) * 100) : 0;
    return { total, ready, pending, percent };
  }, [contributions]);

  const countByParticipant = useMemo(() => {
    const counts = new Map<string, { total: number; ready: number }>();
    for (const p of participants) {
      counts.set(p.id, { total: 0, ready: 0 });
    }
    for (const c of contributions) {
      if (!c.assigneeId) continue;
      const current = counts.get(c.assigneeId);
      if (current) {
        current.total += 1;
        if (c.status === "listo") current.ready += 1;
      }
    }
    return counts;
  }, [participants, contributions]);

  const filteredContributions = useMemo(() => {
    return contributions
      .filter((item) => {
        if (statusFilter !== "todos" && item.status !== statusFilter) {
          return false;
        }
        if (categoryFilter !== "todas" && item.category !== categoryFilter) {
          return false;
        }
        if (assigneeFilter === "sin_asignar") {
          return !item.assigneeId || !participantMap.has(item.assigneeId);
        }
        if (assigneeFilter !== "todos") {
          return item.assigneeId === assigneeFilter;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === "pendiente" ? -1 : 1;
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [
    contributions,
    statusFilter,
    categoryFilter,
    assigneeFilter,
    participantMap,
  ]);

  const handleAddParticipantSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = newParticipantName.trim();
    if (!cleaned) {
      setParticipantError("Escribe el nombre del asistente.");
      return;
    }
    const exists = participants.some(
      (p) => p.name.trim().toLowerCase() === cleaned.toLowerCase(),
    );
    if (exists) {
      setParticipantError("Esa persona ya está en el grupo.");
      return;
    }
    onAddParticipant(cleaned);
    setNewParticipantName("");
    setParticipantError(null);
  };

  const handleCommitRenameParticipant = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingParticipantId || !onRenameParticipant) return;
    const cleaned = editingParticipantName.trim();
    if (!cleaned) {
      setParticipantError("El nombre no puede quedar vacío.");
      return;
    }
    const exists = participants.some(
      (p) =>
        p.id !== editingParticipantId &&
        p.name.trim().toLowerCase() === cleaned.toLowerCase(),
    );
    if (exists) {
      setParticipantError("Ya existe otra persona con ese nombre.");
      return;
    }
    onRenameParticipant(editingParticipantId, cleaned);
    setEditingParticipantId(null);
    setEditingParticipantName("");
    setParticipantError(null);
  };

  const handleTryRemoveParticipant = (person: TripParticipant) => {
    if (participants.length <= 1) {
      setParticipantError("Debe quedar al menos un asistente en la quedada.");
      return;
    }
    if (lockedParticipantIds?.has(person.id)) {
      setParticipantError(
        `No se puede quitar a ${person.name} mientras participe en algún gasto compartido.`,
      );
      return;
    }
    if (assigneeFilter === person.id) {
      setAssigneeFilter("todos");
    }
    if (editingParticipantId === person.id) {
      setEditingParticipantId(null);
      setEditingParticipantName("");
    }
    onRemoveParticipant(person.id);
    setParticipantError(null);
  };

  const hasActiveFilters =
    statusFilter !== "todos" ||
    categoryFilter !== "todas" ||
    assigneeFilter !== "todos";

  return (
    <section
      aria-label="Organización de compras y aportaciones de la quedada"
      className="space-y-5"
    >
      {/* Cabecera resumen */}
      <div className="paper-card relative overflow-hidden rounded-2xl border border-[#D8BE9A] bg-[#FFFDF8] p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="font-stamp inline-flex items-center gap-1.5 rounded-full border border-[#D7A286] bg-[#FBEAE0] px-2.5 py-0.5 text-[11px] font-bold tracking-[0.14em] text-[#8E3C20] uppercase">
              <ShoppingBasket className="h-3.5 w-3.5" />
              {t("Quién compra qué", "Who brings what")} · {tripTitle}
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#3D2719]">
              {t(
                "Lista compartida de compras y aportaciones",
                "Shared shopping & contribution list",
              )}
            </h2>
            <p className="mt-1 text-sm text-[#6B5542]">
              {t(
                "Reparte comida, bebida, hielo y extras entre el grupo y marca con un toque lo que ya está comprado o preparado.",
                "Assign food, drinks, ice, and extras across the group and tap to check off what's ready.",
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenAddContribution}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#8E3C20] bg-[#A64B2A] px-4 py-2 text-sm font-semibold text-[#FFFDF8] shadow-xs transition hover:bg-[#8E3C20] active:scale-[0.99]"
            >
              <Plus className="h-4 w-4" />
              {t("Añadir aportación", "Add item")}
            </button>
            <button
              type="button"
              onClick={onOpenPrintAlbum}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4BC96] bg-[#FAF2E2] px-3.5 py-2 text-xs font-semibold text-[#563F2B] transition hover:bg-[#F3E5CA]"
            >
              <Printer className="h-4 w-4" />
              {t("Ver en PDF", "View in PDF")}
            </button>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="mt-5 rounded-xl border border-[#E5D3B5] bg-[#FAF4E8] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-[#4B3524]">
              {stats.ready} {t("de", "of")} {stats.total}{" "}
              {stats.total === 1
                ? t("aportación lista", "item ready")
                : t("aportaciones listas", "items ready")}
            </span>
            <span className="text-xs font-semibold text-[#8E3C20]">
              {stats.pending === 0 && stats.total > 0
                ? t("¡Todo preparado para la quedada!", "All set for the meetup!")
                : `${stats.pending} ${stats.pending === 1 ? t("pendiente", "pending") : t("pendientes", "pending")} · ${stats.percent}%`}
            </span>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E8D8BE]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#A64B2A] via-[#C1752A] to-[#3C6C50] transition-all duration-300"
              style={{ width: `${stats.percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bloque de asistentes / participantes */}
      <div className="paper-card rounded-2xl border border-[#D8BE9A] bg-[#FFFDF8] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#3D2719]">
            <Users className="h-4 w-4 text-[#A64B2A]" />
            {t("Asistentes del grupo", "Group attendees")} ({participants.length})
          </h3>
          <span className="text-xs text-[#7D6650]">
            {t(
              "Compartidos con Gastos · Toca un nombre para filtrar",
              "Shared with Expenses · Tap a name to filter",
            )}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {participants.map((person) => {
            const personCount = countByParticipant.get(person.id) ?? {
              total: 0,
              ready: 0,
            };
            const isSelected = assigneeFilter === person.id;
            const isEditingThis = editingParticipantId === person.id;

            if (isEditingThis) {
              return (
                <form
                  key={person.id}
                  onSubmit={handleCommitRenameParticipant}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#8E3C20] bg-[#FFFDF8] px-2 py-1 shadow-xs"
                >
                  <input
                    type="text"
                    value={editingParticipantName}
                    onChange={(event) =>
                      setEditingParticipantName(event.target.value)
                    }
                    aria-label={`Editar nombre de ${person.name}`}
                    autoFocus
                    className="min-h-[34px] w-28 rounded-lg px-2 text-base text-[#3D2719] focus:outline-none sm:w-32 sm:text-sm"
                  />
                  <button
                    type="submit"
                    aria-label="Guardar nombre"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#A64B2A] text-white hover:bg-[#8E3C20]"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingParticipantId(null);
                      setEditingParticipantName("");
                    }}
                    aria-label="Cancelar edición"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#7D6650] hover:bg-[#EADAC0]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </form>
              );
            }

            return (
              <div
                key={person.id}
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-1.5 py-1 transition ${
                  isSelected
                    ? "border-[#8E3C20] bg-[#A64B2A] text-[#FFFDF8] shadow-xs"
                    : "border-[#D8C29F] bg-[#FAF4E8] text-[#4B3524]"
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setAssigneeFilter(isSelected ? "todos" : person.id)
                  }
                  className="inline-flex min-h-[36px] items-center gap-2 rounded-lg px-2.5 text-sm font-semibold"
                >
                  <span>{person.name}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                      isSelected
                        ? "bg-white/20 text-[#FFFDF8]"
                        : "bg-[#EADAC0] text-[#5B412B]"
                    }`}
                  >
                    {personCount.ready}/{personCount.total}
                  </span>
                </button>
                {onRenameParticipant && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingParticipantId(person.id);
                      setEditingParticipantName(person.name);
                      setParticipantError(null);
                    }}
                    aria-label={`Editar nombre de ${person.name}`}
                    title={`Editar nombre de ${person.name}`}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition ${
                      isSelected
                        ? "text-white/85 hover:bg-white/15 hover:text-white"
                        : "text-[#8B735B] hover:bg-[#EADAC0] hover:text-[#4B3524]"
                    }`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleTryRemoveParticipant(person)}
                  aria-label={`Quitar a ${person.name} del grupo`}
                  title={`Quitar a ${person.name}`}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition ${
                    isSelected
                      ? "text-white/80 hover:bg-white/15 hover:text-white"
                      : "text-[#8B735B] hover:bg-[#EADAC0] hover:text-[#6B2D1F]"
                  }`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleAddParticipantSubmit}
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={newParticipantName}
            onChange={(event) => {
              setNewParticipantName(event.target.value);
              if (participantError) setParticipantError(null);
            }}
            placeholder={t(
              "Añadir asistente (ej. Sofía, Carlos...)",
              "Add attendee (e.g. Sofia, Carlos...)",
            )}
            className="min-h-[44px] flex-1 rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#C9A87E] bg-[#F5E7CE] px-4 py-2 text-sm font-semibold text-[#5A3A1E] transition hover:bg-[#ECD7B4]"
          >
            <UserPlus className="h-4 w-4" />
            {t("Añadir persona", "Add person")}
          </button>
        </form>
        {participantError && (
          <p className="mt-1.5 text-xs font-medium text-[#A63A2B]">
            {participantError}
          </p>
        )}
      </div>

      {/* Filtros táctiles */}
      <div className="paper-card rounded-2xl border border-[#D8BE9A] bg-[#FFFDF8] p-4 shadow-xs">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "todos", label: `${t("Todos", "All")} (${stats.total})` },
                {
                  id: "pendiente",
                  label: `${t("Pendientes", "Pending")} (${stats.pending})`,
                },
                { id: "listo", label: `${t("Listos", "Ready")} (${stats.ready})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                  statusFilter === opt.id
                    ? "border-[#8E3C20] bg-[#A64B2A] text-[#FFFDF8] shadow-xs"
                    : "border-[#DCC6A4] bg-[#FAF4E8] text-[#5B4430] hover:bg-[#F2E6D0]"
                }`}
              >
                {opt.label}
              </button>
            ))}

            <div className="ml-auto flex items-center gap-2">
              <label
                htmlFor="meetup-assignee-filter"
                className="sr-only"
              >
                {t("Filtrar por responsable", "Filter by assignee")}
              </label>
              <select
                id="meetup-assignee-filter"
                value={assigneeFilter}
                onChange={(event) => setAssigneeFilter(event.target.value)}
                className="min-h-[40px] rounded-xl border border-[#D4BC96] bg-[#FAF4E8] px-3 py-1.5 text-base font-medium text-[#4B3524] focus:border-[#A64B2A] focus:outline-none sm:text-xs"
              >
                <option value="todos">
                  {t("Todos los responsables", "All assignees")}
                </option>
                <option value="sin_asignar">
                  {t("Sin asignar", "Unassigned")}
                </option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-dashed border-[#E5D3B5] pt-3">
            <button
              type="button"
              onClick={() => setCategoryFilter("todas")}
              className={`min-h-[38px] rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                categoryFilter === "todas"
                  ? "border-[#4B3524] bg-[#4B3524] text-[#FFFDF8]"
                  : "border-[#DCC6A4] bg-[#FFFDF8] text-[#5B4430] hover:bg-[#FAF4E8]"
              }`}
            >
              {t("Todas las categorías", "All categories")}
            </button>
            {MEETUP_CONTRIBUTION_CATEGORIES.map((rawCat) => {
              const cat = localizeMeetupContributionCategoryMeta(rawCat, locale);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                    categoryFilter === cat.id
                      ? cat.activeChipClasses
                      : "border-[#DCC6A4] bg-[#FFFDF8] text-[#5B4430] hover:bg-[#FAF4E8]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("todos");
                  setCategoryFilter("todas");
                  setAssigneeFilter("todos");
                }}
                className="ml-auto min-h-[38px] rounded-lg px-2.5 text-xs font-semibold text-[#8E3C20] underline-offset-2 hover:underline"
              >
                {t("Limpiar filtros", "Clear filters")}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Listado de aportaciones */}
      {filteredContributions.length === 0 ? (
        <div className="paper-card rounded-2xl border border-dashed border-[#D2B78F] bg-[#FFFDF8] p-8 text-center">
          <ShoppingBasket className="mx-auto h-10 w-10 text-[#B48A5E]" />
          <h3 className="mt-3 font-serif text-lg font-bold text-[#3D2719]">
            {contributions.length === 0
              ? "Todavía no hay compras ni aportaciones"
              : "No hay resultados con estos filtros"}
          </h3>
          <p className="mt-1 text-sm text-[#6B5542]">
            {contributions.length === 0
              ? "Añade comida, bebida, hielo o extras y asigna quién lleva cada cosa."
              : "Prueba a cambiar el estado, la categoría o la persona seleccionada."}
          </p>
          <div className="mt-4 flex justify-center">
            {contributions.length === 0 ? (
              <button
                type="button"
                onClick={onOpenAddContribution}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#8E3C20] bg-[#A64B2A] px-4 py-2 text-sm font-semibold text-[#FFFDF8] transition hover:bg-[#8E3C20]"
              >
                <Plus className="h-4 w-4" />
                Añadir primera aportación
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("todos");
                  setCategoryFilter("todas");
                  setAssigneeFilter("todos");
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4BC96] bg-[#FAF2E2] px-4 py-2 text-sm font-semibold text-[#4B3524]"
              >
                Ver toda la lista
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredContributions.map((item) => {
            const catMeta = localizeMeetupContributionCategoryMeta(
              getMeetupContributionCategoryMeta(item.category),
              locale,
            );
            const assignee = item.assigneeId
              ? participantMap.get(item.assigneeId)
              : undefined;
            const isReady = item.status === "listo";

            return (
              <article
                key={item.id}
                className={`paper-card rounded-2xl border p-4 transition sm:p-4.5 ${
                  isReady
                    ? "border-[#B8D4BE] bg-[#F5FBF6]"
                    : "border-[#D8BE9A] bg-[#FFFDF8]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleContributionStatus(item.id)}
                    aria-label={
                      isReady
                        ? `Marcar "${item.item}" como pendiente`
                        : `Marcar "${item.item}" como listo`
                    }
                    className={`mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 ${
                      isReady
                        ? "border-[#3C6C50] bg-[#3C6C50] text-[#FFFDF8] shadow-xs"
                        : "border-[#CBB089] bg-[#FAF4E8] text-[#7D6650] hover:border-[#A64B2A] hover:text-[#A64B2A]"
                    }`}
                  >
                    {isReady ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-md border border-dashed px-2 py-0.5 text-[11px] font-semibold ${catMeta.badgeClasses}`}
                      >
                        {catMeta.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          isReady
                            ? "border-[#8FB79A] bg-[#D9ECDD] text-[#224A33]"
                            : "border-[#DFAF6C] bg-[#FCEBD0] text-[#7B4713]"
                        }`}
                      >
                        {isReady
                          ? t("Listo", "Ready")
                          : t("Pendiente", "Pending")}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#DFCCA8] bg-[#FAF2E2] px-2 py-0.5 text-[11px] font-semibold text-[#5B412B]">
                        <Users className="h-3 w-3 text-[#A64B2A]" />
                        {assignee ? assignee.name : t("Sin asignar", "Unassigned")}
                      </span>
                    </div>

                    <h4
                      className={`mt-2 text-base font-bold leading-snug ${
                        isReady
                          ? "text-[#476752] line-through decoration-[#6C967A]"
                          : "text-[#3D2719]"
                      }`}
                    >
                      {item.item}
                    </h4>

                    {(item.quantity || item.estimatedCost) && (
                      <div className="mt-1.5 flex flex-wrap gap-2 text-xs text-[#6B5542]">
                        {item.quantity && (
                          <span className="rounded-md bg-[#F4EAD8] px-2 py-0.5 font-medium">
                            Cantidad: {item.quantity}
                          </span>
                        )}
                        {item.estimatedCost && (
                          <span className="rounded-md bg-[#F4EAD8] px-2 py-0.5 font-medium">
                            Aprox.: {item.estimatedCost}
                          </span>
                        )}
                      </div>
                    )}

                    {item.notes && (
                      <p className="mt-2 text-xs leading-relaxed text-[#6B5542]">
                        {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => onEditContribution(item)}
                      aria-label={`Editar aportación ${item.item}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DFCCA8] bg-[#FAF4E8] text-[#5B4430] transition hover:border-[#A64B2A] hover:text-[#A64B2A]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteContribution(item.id)}
                      aria-label={`Eliminar aportación ${item.item}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E7C7BE] bg-[#FDF3F0] text-[#9A3A28] transition hover:border-[#9A3A28] hover:bg-[#F9E3DD]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

interface AddContributionModalProps {
  isOpen: boolean;
  participants: TripParticipant[];
  editingContribution: MeetupContribution | null;
  onClose: () => void;
  onSubmit: (
    input: NewMeetupContributionInput,
    editingId?: string,
  ) => void;
}

export function AddContributionModal({
  isOpen,
  participants,
  editingContribution,
  onClose,
  onSubmit,
}: AddContributionModalProps) {
  const { locale, t } = useLocale();
  const [item, setItem] = useState("");
  const [category, setCategory] =
    useState<MeetupContributionCategory>("comida");
  const [assigneeId, setAssigneeId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [estimatedCost, setEstimatedCost] = useState("");
  const [status, setStatus] = useState<MeetupContributionStatus>("pendiente");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingContribution) {
      setItem(editingContribution.item);
      setCategory(editingContribution.category);
      setAssigneeId(editingContribution.assigneeId ?? "");
      setQuantity(editingContribution.quantity ?? "");
      setEstimatedCost(editingContribution.estimatedCost ?? "");
      setStatus(editingContribution.status);
      setNotes(editingContribution.notes ?? "");
    } else {
      setItem("");
      setCategory("comida");
      setAssigneeId(participants[0]?.id ?? "");
      setQuantity("");
      setEstimatedCost("");
      setStatus("pendiente");
      setNotes("");
    }
    setError(null);
  }, [isOpen, editingContribution, participants]);

  if (!isOpen) return null;

  const activeCategoryMeta = localizeMeetupContributionCategoryMeta(
    getMeetupContributionCategoryMeta(category),
    locale,
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanedItem = item.trim();
    if (!cleanedItem) {
      setError("Indica qué hay que comprar o llevar.");
      return;
    }

    onSubmit(
      {
        item: cleanedItem,
        category,
        assigneeId: assigneeId || undefined,
        quantity: quantity.trim() || undefined,
        estimatedCost: estimatedCost.trim() || undefined,
        status,
        notes: notes.trim() || undefined,
      },
      editingContribution?.id,
    );
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-contribution-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2A1B10]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div className="safe-bottom max-h-[92vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-3xl border border-[#D4BC96] bg-[#FFFDF8] shadow-2xl sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E7D7BC] bg-[#FAF2E2] px-5 py-4">
          <div>
            <p className="font-stamp text-[10px] font-bold tracking-[0.16em] text-[#8E3C20] uppercase">
              {t("Organización de quedada", "Meetup planning")}
            </p>
            <h2
              id="add-contribution-modal-title"
              className="font-serif text-xl font-bold text-[#3D2719]"
            >
              {editingContribution
                ? t("Editar aportación", "Edit item")
                : t("Añadir compra o aportación", "Add shopping item")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#D8C29F] bg-[#FFFDF8] text-[#5B4430] hover:bg-[#F3E6CE]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <span className="mb-1.5 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase">
              Categoría
            </span>
            <div className="grid grid-cols-2 gap-2">
              {MEETUP_CONTRIBUTION_CATEGORIES.map((rawCat) => {
                const cat = localizeMeetupContributionCategoryMeta(rawCat, locale);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      category === cat.id
                        ? cat.activeChipClasses
                        : "border-[#DCC6A4] bg-[#FAF4E8] text-[#5B4430] hover:bg-[#F2E6D0]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="contribution-item"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
            >
              Qué comprar o llevar *
            </label>
            <input
              id="contribution-item"
              type="text"
              required
              value={item}
              onChange={(event) => {
                setItem(event.target.value);
                if (error) setError(null);
              }}
              placeholder={activeCategoryMeta.placeholderItem}
              className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contribution-assignee"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
              >
                Quién se encarga
              </label>
              <select
                id="contribution-assignee"
                value={assigneeId}
                onChange={(event) => setAssigneeId(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3 py-2.5 text-base text-[#3D2719] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
              >
                <option value="">Sin asignar todavía</option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase">
                Estado
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus("pendiente")}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    status === "pendiente"
                      ? "border-[#B4691E] bg-[#B4691E] text-[#FFFDF8]"
                      : "border-[#DCC6A4] bg-[#FAF4E8] text-[#5B4430]"
                  }`}
                >
                  Pendiente
                </button>
                <button
                  type="button"
                  onClick={() => setStatus("listo")}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    status === "listo"
                      ? "border-[#3C6C50] bg-[#3C6C50] text-[#FFFDF8]"
                      : "border-[#DCC6A4] bg-[#FAF4E8] text-[#5B4430]"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  Listo
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contribution-quantity"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
              >
                Cantidad (opcional)
              </label>
              <input
                id="contribution-quantity"
                type="text"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                placeholder="Ej. 3 bolsas, 2 botellas"
                className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="contribution-cost"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
              >
                Coste aprox. (opcional)
              </label>
              <input
                id="contribution-cost"
                type="text"
                value={estimatedCost}
                onChange={(event) => setEstimatedCost(event.target.value)}
                placeholder="Ej. 18 €"
                className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contribution-notes"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
            >
              Nota o detalle (opcional)
            </label>
            <textarea
              id="contribution-notes"
              rows={2}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Ej. Sin gluten, comprar bien frío o recoger el viernes..."
              className="w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-[#E0A79A] bg-[#FBEAE5] px-3 py-2 text-xs font-semibold text-[#91301F]">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[#D4BC96] bg-[#FAF4E8] px-4 py-2 text-sm font-semibold text-[#5B4430] hover:bg-[#F2E6D0]"
            >
              {t("Cancelar", "Cancel")}
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl border border-[#8E3C20] bg-[#A64B2A] px-5 py-2 text-sm font-semibold text-[#FFFDF8] shadow-xs hover:bg-[#8E3C20]"
            >
              {editingContribution
                ? t("Guardar cambios", "Save changes")
                : t("Añadir a la lista", "Add to list")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
