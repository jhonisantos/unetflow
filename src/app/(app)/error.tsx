"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 animate-fadeIn">
            <div className="text-6xl">😵</div>
            <h2 className="text-xl font-bold text-slate-800">Algo deu errado</h2>
            <p className="text-sm text-slate-500 text-center max-w-md">
                Houve um problema ao carregar esta página. Tente novamente ou volte para o dashboard.
            </p>
            <div className="flex gap-3">
                <button
                    onClick={reset}
                    className="bg-unetOrange text-white px-6 py-2.5 rounded-xl font-semibold
                     hover:brightness-110 transition shadow-md"
                >
                    Tentar novamente
                </button>
                <a
                    href="/dashboard"
                    className="bg-slate-100 text-slate-700 px-6 py-2.5 rounded-xl font-semibold
                     hover:bg-slate-200 transition"
                >
                    Voltar ao Dashboard
                </a>
            </div>
        </div>
    );
}
