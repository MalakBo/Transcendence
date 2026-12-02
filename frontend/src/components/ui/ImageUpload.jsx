import { useEffect, useId, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ImageUpload({ value = null, onChange, currentImage = null, label = "Photo", disabled = false, aspectRatio = "aspect-video", }) {
    const inputId = useId();
    const inputRef = useRef(null);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if(!value) {
            setPreview(null);
            return;
        }
        const objectUrl = URL.createObjectURL(value);
        setPreview(objectUrl);

        return() => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [value]);
    function handleFileChange(event) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if(!file)
            return;

        setError("");
        if (!ALLOWED_TYPES.includes(file.type)) {
            setError("Only JPEG, PNG and WebP images are allowed.");
            return;
        }
        if (file.size > MAX_IMAGE_SIZE) {
            setError("Image must not exceed 5 MB.");
            return;
        }
        onChange(file);
    }
    function handleClear() {
        onChange(null);
        setError("");
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    }
    const displayedImage = preview || currentImage;
    
    return (
        <div className="space-y-3">
            <label htmlFor={inputId} className="text-sm font-medium text-foreground"> {label} </label>
            <div className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-muted/30 ${aspectRatio}`}>
                {displayedImage ? (
                    <>
                        <img src={displayedImage} alt={`${label} preview`} className="h-full w-full object-cover"/>
                        {value && (
                            <Button
                                type="button"
                                variant="secondary"
                                size="icon"
                                disabled={disabled}
                                onClick={handleClear}
                                aria-label="Clear selected image"
                                className="absolute right-3 top-3"> <X /> </Button>
                        )}
                    </>
                ): (
                    <div className="flex flex-col items-center gap-2 p-5 text-center">
                        <ImagePlus className="size-9 text-muted-foreground" />
                        <p className="text-sm font-medium">Choose an image</p>
                        <p className="text-xs text-muted-foreground">JPEG, PNG and WebP</p>
                        <p className="text-xs text-muted-foreground"> Maximum size: 5 MB</p>
                    </div>
                )}
            </div>
            <Input ref={inputRef} id={inputId} type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled}
                onChange={handleFileChange} className="sr-only" tabIndex={-1}/>
            <Button type="button" variant="outline" disabled={disabled} onClick={() => inputRef.current?.click()} className="w-full"> 
                <ImagePlus className="size-4" />
                {displayedImage ? "Change Image" : "Browse files"} </Button>
            {value && (
                <p className="break-all text-xs text-muted-foreground">{value.name}</p>
            )}
            {error && (
                <p role="alert" className="text-sm text-destructive">{error}</p>
            )}
        </div>
    );
}