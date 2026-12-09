export default function FieldErrors({ id, errors = [] }) {
    if (!errors.length) return null;

    return (
        <div id={id} className="mt-1 space-y-1" role="alert">
            {errors.map((error, index) => (
                <p
                    key={index}
                    className="text-red-400 text-xs px-1"
                >
                    {error}
                </p>
            ))}
        </div>
    );
}