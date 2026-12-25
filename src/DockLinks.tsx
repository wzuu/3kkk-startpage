import { useState } from "react";
import { createPortal } from "react-dom";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Config, Link } from "./data";

type Props = { d: Config; editor: (i: number) => void };
function Shortcut({
  d,
  editor,
  id,
  l,
  dragging,
}: Props & { id: number; l: Link; dragging: boolean }) {
  const { setNodeRef, listeners, transform, transition, isDragging } =
    useSortable({ id });
  const [pos, position] = useState<DOMRect>();
  function enter(el: HTMLElement) {
    position(el.getBoundingClientRect());
  }
  return (
    <div
      ref={setNodeRef}
      className="item"
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        zIndex: isDragging ? 3 : 0,
        opacity: isDragging ? 0.75 : 1,
      }}
    >
      <a
        href={l.url}
        target={d.newTab ? "_blank" : "_self"}
        rel="noreferrer"
        aria-label={l.title}
        draggable={false}
        {...listeners}
        onContextMenu={(e) => {
          e.preventDefault();
          editor(id);
        }}
        onPointerEnter={(e) => enter(e.currentTarget)}
        onPointerLeave={() => position(undefined)}
        onFocus={(e) => enter(e.currentTarget)}
        onBlur={() => position(undefined)}
        onPointerDownCapture={() => position(undefined)}
        style={{
          backgroundColor: l.color || "#fff",
          width: d.size,
          height: d.size,
        }}
      >
        {l.image || l.icon ? (
          <img
            draggable={false}
            alt=""
            src={l.image || "./icons/" + l.icon + ".svg"}
            className={
              l.image
                ? "custom"
                : ["github-icon", "openai-icon", "bilibili", "zhihu"].includes(
                      l.icon!,
                    )
                  ? "invert"
                  : ""
            }
          />
        ) : (
          l.title.slice(0, 1).toUpperCase()
        )}
      </a>
      {pos &&
        d.labels &&
        !dragging &&
        createPortal(
          <span
            role="tooltip"
            className="tip"
            style={{
              left: Math.max(
                115,
                Math.min(innerWidth - 115, pos.left + pos.width / 2),
              ),
              top: pos.top - 12,
            }}
          >
            {l.title}
          </span>,
          document.body,
        )}
    </div>
  );
}
export function DockLinks({
  d,
  editor,
  reorder,
}: Props & { reorder: (items: Link[]) => void }) {
  const [dragging, drag] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const links = d.groups[d.active].links;
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={() => drag(true)}
      onDragCancel={() => drag(false)}
      onDragEnd={({ active, over }) => {
        drag(false);
        if (over && over.id !== active.id)
          reorder(arrayMove(links, Number(active.id), Number(over.id)));
      }}
    >
      <SortableContext
        items={links.map((_, i) => i)}
        strategy={horizontalListSortingStrategy}
      >
        <div
          className={"links " + (d.zoom && !dragging ? "zoom" : "")}
          style={{ gap: d.gap }}
          onWheel={(e) => {
            if (!e.deltaX) e.currentTarget.scrollLeft += e.deltaY;
          }}
        >
          {links.map((l, id) => (
            <Shortcut key={id} {...{ l, id, dragging, d, editor }} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
