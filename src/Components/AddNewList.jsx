export default function Button({ label, onClick, type = "primary" }) {
    const baseStyle =
        "px-4 py-2 rounded-lg font-semibold transition-colors duration-200";
    const styles = {
        primary: `${baseStyle} bg-blue-500 text-white hover:bg-blue-600`,
        secondary: `${baseStyle} bg-gray-200 text-gray-800 hover:bg-gray-300`,
        danger: `${baseStyle} bg-red-500 text-white hover:bg-red-600`,
    };

    return (
        <button className={styles[type]} onClick={onClick}>
            {label}
        </button>
    );
}
