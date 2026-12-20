/** Shown instead of the normal pages while the window is maximized (big view). */
const BigView = () => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2">
      <h1 className="text-4xl font-semibold">Hello world</h1>
      <p className="text-muted-foreground">This is the big view.</p>
    </div>
  );
};

export default BigView;
