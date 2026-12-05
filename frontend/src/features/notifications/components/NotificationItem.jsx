import {
    Item,
    ItemContent,
    ItemMedia,
    ItemTitle,
    ItemDescription
} from "../../../components/ui/item"

export default function NotificationItem({ notification })
{
    return(
        <Item>
            <ItemMedia variant="icon">
            </ItemMedia>
                <ItemContent>
                    <ItemTitle> 
                        {notification.message}
                    </ItemTitle>
                    <ItemDescription> 
                        {notification.entityType}
                    </ItemDescription>
                </ItemContent>
        </Item>
    );
}
