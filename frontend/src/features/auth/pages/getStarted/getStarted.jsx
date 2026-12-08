import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../../../../components/ui/card";

const OPTIONS = [
    { value: "ORGANIZER", title: "Organizer", path: "/#" },
    { value: "PROVIDER", title: "Provider", path: "/provider/home" }
];

export default function GetStarted()
{
    const navigate = useNavigate();
    return (
        <main>
                <h1>Select your role</h1>
                {/* {OPTIONS.map(({ value, title, path }) => (
                    <Card
                        key={value}
                        onClick={() => navigate(path)}
                    >{title}</Card>

                ))} */}
        </main>
    )
}

