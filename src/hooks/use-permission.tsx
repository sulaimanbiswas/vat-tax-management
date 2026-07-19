import { useAuth } from "@/context/auth-context";

export const usePermission = () => {
    const { user } = useAuth();

    const hasPermission = (permissions: string[]): boolean => {
        if (!user) return false;

        const userPermissions = user.role.permissions || [];

        return permissions.some((permission) =>
            userPermissions.includes(permission),
        );
    };

    return { hasPermission };
};
