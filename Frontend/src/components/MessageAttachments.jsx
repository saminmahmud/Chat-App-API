import { FileText, Download } from "lucide-react";

export default function MessageAttachments({
    attachments = [],
    type,
}) {
    if (!attachments.length) return null;

    const getFileName = (url) => {
        const name = url.split("?")[0].split("/").pop();

        try {
            return decodeURIComponent(name);
        } catch {
            return name;
        }
    };

    return (
        <div className="flex flex-col gap-2">
            {attachments.map((attachment) => {

                if (type === "image") {
                    return (
                        <a
                            key={attachment.id}
                            href={attachment.file}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <img
                                src={attachment.file}
                                alt="Message attachment"
                                loading="lazy"
                                className="max-w-full max-h-[320px] rounded-xl object-contain"
                            />
                        </a>
                    );
                }

                if (type === "video") {
                    return (
                        <video
                            key={attachment.id}
                            src={attachment.file}
                            controls
                            preload="metadata"
                            className="max-w-full max-h-[320px] rounded-xl"
                        />
                    );
                }

                return (
                    <a
                        key={attachment.id}
                        href={attachment.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 bg-black/15 rounded-lg p-3"
                    >
                        <FileText
                            size={24}
                            className="shrink-0"
                        />

                        <span className="flex-1 min-w-0 text-sm break-all">
                            {getFileName(attachment.file)}
                        </span>

                        <Download
                            size={18}
                            className="shrink-0"
                        />
                    </a>
                );
            })}
        </div>
    );
}