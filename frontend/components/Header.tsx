"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Bell, ChevronDown, Flame, Search, User, Menu, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

export function Header() {
    const router = useRouter();
    const [userInfo, setUserInfo] = useState<{ username: string; email: string } | null>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('userInfo');
        if (storedUser) {
            const parsed = JSON.parse(storedUser);
            setUserInfo({
                username: parsed.username || 'User',
                email: parsed.email || 'user@example.com'
            });
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        router.push('/login');
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center justify-between">
                {/* Left: Brand Logo */}
                <div className="flex items-center gap-2">
                    {/* Mobile Menu Trigger (Hidden on Desktop) */}
                    <Button variant="ghost" size="icon" className="md:hidden">
                        <Menu className="h-5 w-5" />
                    </Button>
                    <Link href="/dashboard" className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                            T
                        </div>
                        <span className="text-xl font-bold hidden md:inline-block">TOEIC Master</span>
                    </Link>
                </div>

                {/* Center: Navigation Links (Desktop) */}
                <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
                    <Link href="/exams" className="transition-colors hover:text-blue-600">
                        Online Exams
                    </Link>
                    <Link href="/practice/setup" className="transition-colors hover:text-blue-600">
                        Practice Mode
                    </Link>
                    <Link href="/vocabulary" className="transition-colors hover:text-blue-600">
                        Vocabulary
                    </Link>
                    <Link href="/analytics" className="transition-colors hover:text-blue-600">
                        Analytics
                    </Link>
                </nav>

                {/* Right: User Actions */}
                <div className="flex items-center gap-4">
                    {/* Search Bar */}
                    <div className="hidden md:flex items-center relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <input
                            type="search"
                            placeholder="Search..."
                            className="h-9 w-64 rounded-md border border-input bg-transparent pl-9 pr-4 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                        />
                    </div>

                    {/* Streak Counter */}
                    <div className="hidden sm:flex items-center gap-1 text-orange-500 font-semibold text-sm bg-orange-50 px-3 py-1.5 rounded-full">
                        <Flame className="h-4 w-4 fill-orange-500" />
                        <span>5 Days</span>
                    </div>

                    {/* Notification Bell */}
                    <Button variant="ghost" size="icon" className="relative">
                        <Bell className="h-5 w-5" />
                        <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-600 border border-white"></span>
                    </Button>

                    {/* User Dropdown */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src="/avatars/01.png" alt="@user" />
                                    <AvatarFallback>{userInfo ? getInitials(userInfo.username) : 'U'}</AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end" forceMount>
                            <DropdownMenuLabel className="font-normal">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium leading-none">
                                        {userInfo?.username || 'User'}
                                    </p>
                                    <p className="text-xs leading-none text-muted-foreground">
                                        {userInfo?.email || 'user@example.com'}
                                    </p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => router.push('/profile')}>
                                <User className="mr-2 h-4 w-4" />
                                <span>Profile</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem>Settings</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>Log out</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    )
}
