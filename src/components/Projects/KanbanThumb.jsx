// Miniatura desenhada do Kanbee: 3 colunas kanban
export default function KanbanThumb() {
  return (
    <div className="kanban" aria-hidden="true">
      <div className="kanban__col">
        <span className="kanban__head" style={{ width: '50%' }} />
        <span className="kanban__card kanban__card--cream" />
        <span className="kanban__card kanban__card--cream" />
      </div>
      <div className="kanban__col">
        <span className="kanban__head" style={{ width: '60%' }} />
        <span className="kanban__card kanban__card--accent" />
      </div>
      <div className="kanban__col">
        <span className="kanban__head" style={{ width: '40%' }} />
        <span className="kanban__card kanban__card--cream" />
        <span className="kanban__card kanban__card--pink" />
        <span className="kanban__card kanban__card--cream" />
      </div>
    </div>
  );
}
